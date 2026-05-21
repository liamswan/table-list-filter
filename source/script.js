/* global setAnswer, fieldProperties, getPluginParameter, $ */

var allChoices = fieldProperties.CHOICES // Full list of choices available
var fieldType = fieldProperties.FIELDTYPE // select_one or select_multiple
var delimiter = getPluginParameter('delimiter') // Delimiter used in the choice label column
var headers = getPluginParameter('headers') // Comma-separated list of column headers
var headerArray = headers ? headers.split(',') : []

// Parse include/exclude parameters (space-separated lists of choice values).
var excludeString = getPluginParameter('exclude')
var includeString = getPluginParameter('include')
var excludeList = (excludeString && excludeString.length > 0) ? excludeString.split(' ') : []
var includeList = (includeString && includeString.length > 0) ? includeString.split(' ') : []

// Filter choices at the data layer, before the table is built.
//   - If excludeList is non-empty: drop choices in excludeList unless also in includeList.
//   - Else if includeList is non-empty: keep only choices in includeList.
//   - Else: keep everything.
var filteredChoices = []
if (excludeList.length > 0) {
    for (let i = 0; i < allChoices.length; i++) {
        var v = allChoices[i].CHOICE_VALUE
        if (excludeList.indexOf(v) === -1 || includeList.indexOf(v) !== -1) {
            filteredChoices.push(allChoices[i])
        }
    }
} else if (includeList.length > 0) {
    for (let i = 0; i < allChoices.length; i++) {
        if (includeList.indexOf(allChoices[i].CHOICE_VALUE) !== -1) {
            filteredChoices.push(allChoices[i])
        }
    }
} else {
    filteredChoices = allChoices.slice()
}

var numberOfChoices = filteredChoices.length

// Build a lookup of surviving values for reconciling prior answers.
var survivingValues = {}
for (let i = 0; i < numberOfChoices; i++) {
    survivingValues[filteredChoices[i].CHOICE_VALUE] = true
}

// Configure DataTables Select extension for single vs multi.
var style, className
if (fieldType === 'select_one') {
    style = 'single'
    className = 'select-radiobox'
} else {
    style = 'multi'
    className = 'select-checkbox'
}

// Build the rows for the DataTable from the filtered choices.
var data = []
for (let i = 0; i < numberOfChoices; i++) {
    const itemObject = {}
    const splitLabel = filteredChoices[i].CHOICE_LABEL.split(delimiter)
    itemObject.check = ''
    itemObject.value = filteredChoices[i].CHOICE_VALUE
    if (splitLabel.length >= 1) {
        for (let j = 0; j < splitLabel.length; j++) {
            itemObject[headerArray[j]] = splitLabel[j]
        }
    }
    data.push(itemObject)
}

// Build column definitions from the keys of the first row (insertion order:
// check, value, then headers). If there are no surviving choices, fall back
// to a header-only structure so DataTables still initialises cleanly.
var $thead = $('#tableId').find('thead')
$thead.append($('<tr>'))
var columns = []
if (data.length > 0) {
    $.each(data[0], function (name) {
        columns.push({ data: name, title: name })
    })
} else {
    columns.push({ data: 'check', title: '' })
    columns.push({ data: 'value', title: 'value' })
    for (let j = 0; j < headerArray.length; j++) {
        columns.push({ data: headerArray[j], title: headerArray[j] })
    }
}

const table = $('#tableId').DataTable({
    data: data,
    columns: columns,
    columnDefs: [
        {
            targets: 0, // first column: the radio/checkbox column
            searchable: false,
            sortable: false,
            orderable: false,
            className: className
        },
        {
            targets: 1, // second column: hidden value
            visible: false,
            searchable: false,
            sortable: false,
            orderable: false
        }
    ],
    order: [],
    info: false,
    paging: false,
    select: {
        items: 'row',
        style: style
    },
    scrollX: true,
    fixedHeader: true
})

table.columns(0).header().to$().html(' ') // Blank header for the select column

// Restore prior selections, but only for values that survived filtering.
// Update setAnswer so the stored answer matches the visible state (drops
// stale values that were filtered out).
var restoredValues = []
for (let n = 0; n < allChoices.length; n++) {
    if (!allChoices[n].CHOICE_SELECTED) continue
    var choiceValue = allChoices[n].CHOICE_VALUE
    if (fieldType === 'select_one') {
        if (survivingValues[choiceValue]) {
            const idx = table.row(function (i, d) { return d.value === choiceValue }).index()
            table.row(idx).select()
            restoredValues.push(choiceValue)
        }
    } else {
        const splitAnswer = choiceValue.split(' ')
        for (let k = 0; k < splitAnswer.length; k++) {
            const v = splitAnswer[k]
            if (survivingValues[v]) {
                const idx = table.row(function (i, d) { return d.value === v }).index()
                table.row(idx).select()
                restoredValues.push(v)
            }
        }
    }
}

// If filtering removed any previously-selected values, push the trimmed
// answer back to the form so storage matches the UI.
if (fieldType === 'select_one') {
    var hadSelectedOne = allChoices.some(function (c) { return c.CHOICE_SELECTED })
    if (hadSelectedOne && restoredValues.length === 0) {
        setAnswer('')
    }
} else {
    var prior = []
    for (let n = 0; n < allChoices.length; n++) {
        if (allChoices[n].CHOICE_SELECTED) {
            const parts = allChoices[n].CHOICE_VALUE.split(' ')
            for (let p = 0; p < parts.length; p++) prior.push(parts[p])
        }
    }
    if (prior.length !== restoredValues.length) {
        setAnswer(restoredValues.join(' '))
    }
}

getSelected()

let ids

function getSelected() {
    table.on('select', function (e, dt, type) {
        if (type === 'row') {
            ids = $.map(table.rows({ selected: true }).data(), function (item) {
                return item.value
            })
        }
        setValue(ids)
    })
    table.on('deselect', function (e, dt, type) {
        if (type === 'row') {
            ids = $.map(table.rows({ selected: true }).data(), function (item) {
                return item.value
            })
        }
        setValue(ids)
    })
}

function setValue(value) {
    if (!value || value.length === 0) {
        setAnswer('')
    } else if (fieldType === 'select_multiple' && value.length > 1) {
        setAnswer(value.join(' '))
    } else {
        setAnswer(value[0].toString())
    }
}

function clearAnswer() {
    if (table) table.rows().deselect()
    setAnswer()
}
