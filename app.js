const canvas = document.getElementById("canvas");
const inspector = document.getElementById("inspector");
const initBtn = document.getElementById("init");
const ROW_GUTTER = 16;

let config, colWidth, startCell = null;
let visuals = [];
let visualCounter = 1;

/* ---------------- utilities ---------------- */

function pxX(col) {
	return config.margin + (col - 1) * (colWidth + config.gutter);
}

canvas.addEventListener("contextmenu", e => {
	e.preventDefault();
	clearSelection();
});

/* ---------------- init ---------------- */

function init() {
	canvas.innerHTML = "";
	startCell = null;
	visuals = [];
	visualCounter = 1;
	inspector.textContent = "Click top-left cell, then bottom-right cell";

	config = {
		width: +cw.value,
		height: +ch.value,
		columns: +cols.value,
		rows: +rows.value,
		margin: +margin.value,
		gutter: +gutter.value
	};

	// derive row height
	const totalRowGutters = (config.rows + 1) * ROW_GUTTER;
	config.rowHeight =
		(config.height - totalRowGutters) / config.rows;

	canvas.style.width = config.width + "px";
	canvas.style.height = config.height + "px";

	const contentWidth = config.width - config.margin * 2;
	colWidth =
		(contentWidth - config.gutter * (config.columns - 1)) /
		config.columns;


	// grid
	for (let r = 1; r <= config.rows; r++) {
		const y = (r - 1) * (config.rowHeight + ROW_GUTTER);

		for (let col = 1; col <= config.columns; col++) {
			const cell = document.createElement("div");
			cell.className = "cell";
			cell.style.left = pxX(col) + "px";
			cell.style.top = y + "px";
			cell.style.width = colWidth + "px";
			cell.style.height = config.rowHeight + "px";
			cell.dataset.col = col;
			cell.dataset.row = r;
			cell.addEventListener("click", () => selectCell(cell));
			canvas.appendChild(cell);
		}
	}
}

/* ---------------- selection ---------------- */

function selectCell(cell) {
	if (!startCell) {
		startCell = cell;
		cell.classList.add("selected");
	} else {
		createVisual(startCell, cell);
		setTimeout(clearSelection, 0);
	}
}

function clearSelection() {
	document.activeElement?.blur();
	document
		.querySelectorAll(".cell.selected")
		.forEach(c => c.classList.remove("selected"));
	startCell = null;
}

/* ---------------- visuals ---------------- */

function createVisual(a, b) {
	const sc = Math.min(+a.dataset.col, +b.dataset.col);
	const ec = Math.max(+a.dataset.col, +b.dataset.col);
	const sr = Math.min(+a.dataset.row, +b.dataset.row);
	const er = Math.max(+a.dataset.row, +b.dataset.row);

	const x = pxX(sc);
	const y =
		(sr - 1) * (config.rowHeight + ROW_GUTTER);
	const width =
		(ec - sc + 1) * colWidth + (ec - sc) * config.gutter;
	const height =
		(er - sr + 1) * config.rowHeight +
		(er - sr) * ROW_GUTTER;

	const id = visualCounter++;

	const visual = {
		id,
		x: Math.round(x),
		y: Math.round(y),
		width: Math.round(width),
		height: Math.round(height),
		startCol: sc,
		endCol: ec,
		startRow: sr,
		endRow: er
	};

	visuals.push(visual);

	const v = document.createElement("div");
	v.className = "visual";
	v.style.left = visual.x + "px";
	v.style.top = visual.y + "px";
	v.style.width = visual.width + "px";
	v.style.height = visual.height + "px";
	v.dataset.id = id;

	// label
	const label = document.createElement("div");
	label.className = "visual-label";
	label.textContent = id;
	v.appendChild(label);

	// delete button
	const del = document.createElement("button");
	del.className = "visual-delete";
	del.textContent = "×";
	del.addEventListener("click", e => {
		e.stopPropagation();
		deleteVisual(id);
	});
	v.appendChild(del);

	canvas.appendChild(v);
	renderInspector();
}

function deleteVisual(id) {
	visuals = visuals.filter(v => v.id !== id);
	canvas.querySelector(`.visual[data-id="${id}"]`)?.remove();
	renderInspector();
}

/* ---------------- inspector ---------------- */

function renderInspector() {
	inspector.textContent = "";
	visuals.forEach(v => {
		inspector.textContent +=
			`Visual ${v.id}
------------------------
X: ${v.x}
Y: ${v.y}
Width: ${v.width}
Height: ${v.height}

Columns: ${v.startCol} → ${v.endCol}
Rows: ${v.startRow} → ${v.endRow}

`;
	});
}

initBtn.onclick = init;
