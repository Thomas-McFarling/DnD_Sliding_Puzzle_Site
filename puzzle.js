class Puzzle {
  constructor({ id, title, description, prompt, hint, solutionText, incorrectText }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.prompt = prompt;
    this.hint = hint;
    this.solutionText = solutionText || "Correct.";
    this.incorrectText = incorrectText;
  }

  renderInList(currentPuzzleId) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "puzzle-card";
    button.dataset.id = this.id;
    button.innerHTML = `<h3>${this.title}</h3><p>${this.description}</p>`;
    button.addEventListener("click", () => showPuzzle(this.id));

    if (this.id === currentPuzzleId) {
      button.classList.add("active");
    }

    return button;
  }

  renderDetails() {
    return `
      <h2>${this.title}</h2>
      <p class="detail-body">${this.description}</p>
      <div class="prompt-box">
        <strong>Prompt</strong>
        <p>${this.prompt}</p>
      </div>
    `;
  }

  attachInteractions() {
    return null;
  }
}

class QuizPuzzle extends Puzzle {
  constructor(options) {
    super(options);
    this.answer = options.answer;
  }

  renderDetails() {
    if(this.hint != null) 
    {return `
      <h2>${this.title}</h2>
      <p class="detail-body">${this.description}</p>
      <div class="prompt-box">
        <strong>Prompt</strong>
        <p>${this.prompt}</p>
      </div>
      <form class="answer-form" id="answer-form">
        <label for="answer">Enter your answer</label>
        <input id="answer" name="answer" type="text" autocomplete="off" placeholder="Type your solution" />
        <button type="submit">Check Answer</button>
      </form>
      <p class="message" id="feedback"></p>
      <p><strong>Hint:</strong> ${this.hint}</p>
    `;}
    else 
    {
      return `
        <h2>${this.title}</h2>
        <p class="detail-body">${this.description}</p>
        <div class="prompt-box">
          <strong>Prompt</strong>
          <p>${this.prompt}</p>
        </div>
        <form class="answer-form" id="answer-form">
          <label for="answer">Enter your answer</label>
          <input id="answer" name="answer" type="text" autocomplete="off" placeholder="Type your solution" />
          <button type="submit">Check Answer</button>
        </form>
        <p class="message" id="feedback"></p>
    `;}
}

  attachInteractions() {
    const form = document.getElementById("answer-form");
    const feedback = document.getElementById("feedback");

    if (!form || !feedback) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = document.getElementById("answer").value.trim().toLowerCase();
      const expected = this.answer.toLowerCase();

      if (input === expected) {
        feedback.textContent = this.solutionText;
        feedback.className = "message success";
      } else {
        feedback.textContent = this.incorrectText || "Not quite.";
        feedback.className = "message error";
      }
    });
  }
}

class SliderPuzzle extends Puzzle {
  constructor(options) {
    super(options);
    this.size = options.size || 3;
    this.initialState = options.initialState;
    this.goalState = options.goalState;
    this.tileLabels = options.tileLabels || [];
    this.currentState = [...this.initialState];
  }

  renderDetails() 
  {
    if(this.hint != null) 
    {return `
      <h2>${this.title}</h2>
      <p class="detail-body">${this.description}</p>
      <div class="prompt-box">
        <strong>Prompt</strong>
        <p>${this.prompt}</p>
      </div>
      <p class="message" id="feedback"></p>
      <div class="slider-board" id="slider-board"></div>
      <div class="slider-actions">
        <button type="button" id="reset-slider">Reset</button>
      </div>
      <p><strong>Hint:</strong> ${this.hint}</p>
    `;
    }
    else 
    {return `
      <h2>${this.title}</h2>
      <p class="detail-body">${this.description}</p>
      <div class="prompt-box">
        <strong>Prompt</strong>
        <p>${this.prompt}</p>
      </div>
      <p class="message" id="feedback"></p>
      <div class="slider-board" id="slider-board"></div>
      <div class="slider-actions">
        <button type="button" id="reset-slider">Reset</button>
      </div>
    `;}
  }

  isMovable(index, state, size) {
    const emptyIndex = state.indexOf("");
    if (emptyIndex === -1) return false;

    const row = Math.floor(index / size);
    const emptyRow = Math.floor(emptyIndex / size);
    const col = index % size;
    const emptyCol = emptyIndex % size;

    return (
      (row === emptyRow && Math.abs(col - emptyCol) === 1) ||
      (col === emptyCol && Math.abs(row - emptyRow) === 1)
    );
  }

  swapTiles(state, firstIndex, secondIndex) {
    const nextState = state.slice();
    [nextState[firstIndex], nextState[secondIndex]] = [nextState[secondIndex], nextState[firstIndex]];
    return nextState;
  }

  isSolved(state) {
    return state.every((value, index) => value === this.goalState[index]);
  }

  renderBoard() {
    const board = document.getElementById("slider-board");
    const feedback = document.getElementById("feedback");

    if (!board || !feedback) return;

    board.innerHTML = "";
    board.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;

    this.currentState.forEach((value, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = value === "" ? "tile empty" : "tile";

      const tileLabel = this.tileLabels[value - 1] ?? value;
      if (value === "") {
        tile.textContent = "";
      } else if (typeof tileLabel === "string") {
        const normalizedPath = tileLabel.replace(/\\/g, "/");
        if (
          normalizedPath.startsWith("http") ||
          normalizedPath.startsWith("data:") ||
          normalizedPath.startsWith("./") ||
          normalizedPath.startsWith("/")
        ) {
          tile.innerHTML = `<img src="${normalizedPath}" alt="Tile ${value}" />`;
        } else {
          tile.textContent = tileLabel;
        }
      } else {
        tile.textContent = tileLabel;
      }

      if (value !== "") {
        tile.classList.toggle("movable", this.isMovable(index, this.currentState, this.size));
        tile.addEventListener("click", () => {
          if (!this.isMovable(index, this.currentState, this.size)) return;

          const nextState = this.swapTiles(this.currentState.slice(), index, this.currentState.indexOf(""));
          this.currentState = nextState;
          this.renderBoard();

          if (this.isSolved(nextState)) {
            feedback.textContent = this.solutionText;
            feedback.className = "message success";
          } else if (this.incorrectText != null){
            feedback.textContent = this.incorrectText || "";
            feedback.className = "message";
          }
        });
      }

      board.appendChild(tile);
    });
  }

  attachInteractions() {
    this.currentState = [...this.initialState];
    this.renderBoard();

    const resetButton = document.getElementById("reset-slider");
    if (!resetButton) return;

    resetButton.addEventListener("click", () => {
      this.currentState = [...this.initialState];
      this.renderBoard();
      const feedback = document.getElementById("feedback");
      if (feedback) {
        feedback.textContent = "";
        feedback.className = "message";
      }
    });
  }
}

class OrderPuzzle extends Puzzle {
  constructor(options) {
    super(options);
    this.size = options.size || 3;
    this.displayOrder = options.displayOrder;
    const correctOrder = options.correctOrder;
    this.allowedOrders = Array.isArray(correctOrder?.[0]) ? correctOrder : [correctOrder];
    this.buttonLabels = options.buttonLabels || [];
    this.pressedOrder = [];
    this.layout = options.layout || "square";
  }

  renderDetails() {
    const layoutClass = this.layout === "circle" ? "circle" : "";

    if (this.hint != null) {
      return `
        <h2>${this.title}</h2>
        <p class="detail-body">${this.description}</p>
        <div class="prompt-box">
          <strong>Prompt</strong>
          <p>${this.prompt}</p>
        </div>
        <p class="message" id="feedback"></p>
        <div class="order-board ${layoutClass}" id="order-board"></div>
        <div class="slider-actions">
          <button type="button" id="clear-order">Clear</button>
        </div>
        <p><strong>Hint:</strong> ${this.hint}</p>
      `;
    }

    return `
      <h2>${this.title}</h2>
      <p class="detail-body">${this.description}</p>
      <div class="prompt-box">
        <strong>Prompt</strong>
        <p>${this.prompt}</p>
      </div>
      <p class="message" id="feedback"></p>
      <div class="order-board ${layoutClass}" id="order-board"></div>
      <div class="slider-actions">
        <button type="button" id="clear-order">Clear</button>
      </div>
    `;
  }

  isSolved(state) {
    return this.allowedOrders.some((allowed) => {
      if (state.length !== allowed.length) {
        return false;
      }
      return state.every((value, index) => value === allowed[index]);
    });
  }

  selectTile(value) {
    const index = this.pressedOrder.indexOf(value);

    if (index >= 0) {
      this.pressedOrder.splice(index, 1);
    } else {
      this.pressedOrder.push(value);
    }

    this.renderBoard();
  }

  attachInteractions() {
    this.pressedOrder = [];
    this.renderBoard();

    const clearButton = document.getElementById("clear-order");
    if (!clearButton) return;

    clearButton.addEventListener("click", () => {
      this.pressedOrder = [];
      this.renderBoard();

      const feedback = document.getElementById("feedback");
      if (feedback) {
        feedback.textContent = "";
        feedback.className = "message";
      }
    });
  }

  renderBoard() {
    const board = document.getElementById("order-board");
    const feedback = document.getElementById("feedback");

    if (!board || !feedback) return;

    board.innerHTML = "";

    if (this.layout === "circle") {
      board.style.gridTemplateColumns = "";
      board.classList.add("circle");
    } else {
      board.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;
      board.classList.remove("circle");
    }

    this.displayOrder.forEach((value, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.dataset.value = value;

      if (this.pressedOrder.includes(value)) {
        tile.classList.add("selected");
      }

      const tileLabel = this.buttonLabels[index] ?? value;
      if (typeof tileLabel === "string") {
        const normalizedPath = tileLabel.replace(/\\/g, "/");
        if (
          normalizedPath.startsWith("http") ||
          normalizedPath.startsWith("data:") ||
          normalizedPath.startsWith("./") ||
          normalizedPath.startsWith("/")
        ) {
          tile.innerHTML = `<img src="${normalizedPath}" alt="Tile ${value}" />`;
        } else {
          tile.textContent = tileLabel;
        }
      } else {
        tile.textContent = tileLabel;
      }

      if (this.layout === "circle") {
        const itemCount = this.displayOrder.length;
        const boardRect = board.getBoundingClientRect();
        const boardSize = Math.min(boardRect.width, boardRect.height);
        const sizeByCount = (boardSize * Math.PI * 0.6) / itemCount;
        const size = Math.min(Math.max(sizeByCount, 60), 115);
        const radiusPx = Math.max(0, boardSize / 2 - size / 2 - 10);
        const radius = (radiusPx / boardSize) * 100;
        const startAngle = itemCount % 2 === 0 ? -Math.PI / 2 + Math.PI / itemCount : -Math.PI / 2;
        const angle = startAngle + (index / itemCount) * Math.PI * 2;
        const left = 50 + Math.cos(angle) * radius;
        const top = 50 + Math.sin(angle) * radius;

        tile.style.position = "absolute";
        tile.style.left = `${left}%`;
        tile.style.top = `${top}%`;
        tile.style.width = `${size}px`;
        tile.style.height = `${size}px`;
        tile.style.transform = "translate(-50%, -50%)";
      }

      tile.addEventListener("click", () => {
        this.selectTile(value);
      });

      if (this.isSolved(this.pressedOrder)) {
        feedback.textContent = this.solutionText;
        feedback.className = "message success";
      } else if (this.incorrectText != null) {
        feedback.textContent = this.incorrectText || "";
        feedback.className = "message";
      }

      board.appendChild(tile);
    });
  }
}