
const canvas = document.getElementById("canvas");
const inspector = document.getElementById("inspector");
const initBtn = document.getElementById("init");

let config, colWidth, startCell = null;

function pxX(col) {
	return config.margin + (col - 1) * (colWidth + config.gutter);
}

function init() {
	canvas.innerHTML = "";
	startCell = null;

	config = {
		width: +cw.value,
		height: +ch.value,
		columns: +cols.value,
		margin: +margin.value,
		gutter: +gutter.value,
		rowHeight: +rowh.value
	};

	canvas.style.width = config.width + "px";
	canvas.style.height = config.height + "px";

	const contentWidth = config.width - config.margin * 2;
	colWidth =
		(contentWidth - config.gutter * (config.columns - 1)) / config.columns;

	let row = 0;
	for (let y = 0; y < config.height; y += config.rowHeight) {
		row++;
		for (let col = 1; col <= config.columns; col++) {
			const cell = document.createElement("div");
			cell.className = "cell";
			cell.style.left = pxX(col) + "px";
			cell.style.top = y + "px";
			cell.style.width = colWidth + "px";
			cell.style.height = config.rowHeight + "px";
			cell.dataset.col = col;
			cell.dataset.row = row;
			cell.onclick = () => selectCell(cell);
			canvas.appendChild(cell);
		}
	}
}

function selectCell(cell) {
	if (!startCell) {
		startCell = cell;
		cell.classList.add("selected");
	} else {
		createVisual(startCell, cell);
		startCell.classList.remove("selected");
		startCell = null;
	}
}

function createVisual(a, b) {
	const sc = Math.min(+a.dataset.col, +b.dataset.col);
	const ec = Math.max(+a.dataset.col, +b.dataset.col);
	const sr = Math.min(+a.dataset.row, +b.dataset.row);
	const er = Math.max(+a.dataset.row, +b.dataset.row);

	const x = pxX(sc);
	const y = (sr - 1) * config.rowHeight;
	const width =
		(ec - sc + 1) * colWidth + (ec - sc) * config.gutter;
	const height = (er - sr + 1) * config.rowHeight;

	const v = document.createElement("div");
	v.className = "visual";
	v.style.left = x + "px";
	v.style.top = y + "px";
	v.style.width = width + "px";
	v.style.height = height + "px";
	canvas.appendChild(v);

	inspector.textContent = `
Power BI Visual
---------------
X: ${Math.round(x)}
Y: ${Math.round(y)}
Width: ${Math.round(width)}
Height: ${Math.round(height)}

Columns: ${sc} → ${ec}
Rows: ${sr} → ${er}
`;
}

initBtn.onclick = init;
