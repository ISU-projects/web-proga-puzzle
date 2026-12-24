const columns = 9
const rows = 6
const total = columns * rows
const tolerance = 20

const board = document.querySelector('#board')
const parts = document.querySelector('#parts')
const message = document.querySelector('#message')
const dialog = document.querySelector('dialog')

let placed = 0
let selected = null
let drag = null

function startGame() {
  cancelDrag()
  selected = null
  placed = 0
  message.textContent = ''
  board.replaceChildren()
  parts.replaceChildren()

  const pieces = []
  for (let i = 0; i < total; i++) {
    const cell = document.createElement('div')
    cell.className = 'cell'
    cell.onclick = () => {
      if (selected) placePiece(selected, cell)
    }
    board.append(cell)

    const piece = document.createElement('div')
    piece.className = 'part'
    piece.dataset.index = i
    const column = i % columns
    const row = Math.floor(i / columns)
    piece.style.backgroundPosition = `${column * 100 / (columns - 1)}% ${row * 100 / (rows - 1)}%`
    piece.onpointerdown = startDrag
    pieces.push(piece)
  }

  while (pieces.length) {
    const slot = document.createElement('div')
    slot.className = 'slot'
    const index = Math.floor(Math.random() * pieces.length)
    slot.append(pieces.splice(index, 1)[0])
    parts.append(slot)
  }
}

function placePiece(piece, cell) {
  if (board.children[piece.dataset.index] !== cell) return

  cell.append(piece)
  piece.onpointerdown = null
  piece.classList.remove('selected')
  selected = null
  placed++
  if (placed === total) message.textContent = 'Поздравляем! Пазл собран!'
}

function startDrag(event) {
  if (drag || event.button !== 0) return
  event.preventDefault()
  const piece = event.currentTarget
  const rect = piece.getBoundingClientRect()
  if (selected) selected.classList.remove('selected')
  selected = piece
  piece.classList.add('selected')
  piece.setPointerCapture(event.pointerId)
  drag = {
    piece,
    id: event.pointerId,
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
    size: rect.width
  }
}

function movePiece(event) {
  if (!drag || drag.id !== event.pointerId) return
  const piece = drag.piece
  piece.classList.add('dragging')
  piece.style.width = piece.style.height = drag.size + 'px'
  piece.style.left = event.clientX - drag.x + 'px'
  piece.style.top = event.clientY - drag.y + 'px'

  const target = document.elementFromPoint(event.clientX, event.clientY)
  drag.cell?.classList.remove('target')
  drag.cell = target?.closest('.cell')
  drag.cell?.classList.add('target')
}

function cancelDrag() {
  if (!drag) return
  const piece = drag.piece
  piece.classList.remove('dragging')
  piece.style.left = piece.style.top = ''
  piece.style.width = piece.style.height = ''
  drag.cell?.classList.remove('target')
  drag = null
}

function endDrag(event) {
  if (!drag || drag.id !== event.pointerId) return
  const piece = drag.piece
  const cell = board.children[piece.dataset.index]
  const rect = cell.getBoundingClientRect()
  const dx = event.clientX - drag.x - rect.left
  const dy = event.clientY - drag.y - rect.top
  const limit = Math.min(tolerance, rect.width / 2)
  cancelDrag()
  if (Math.abs(dx) < limit && Math.abs(dy) < limit) {
    placePiece(piece, cell)
  }
}

document.addEventListener('pointermove', movePiece)
document.addEventListener('pointerup', endDrag)
document.addEventListener('pointercancel', event => {
  if (drag?.id === event.pointerId) cancelDrag()
})
document.querySelector('#restart').onclick = startGame
document.querySelector('#preview').onclick = () => dialog.showModal()
startGame()
