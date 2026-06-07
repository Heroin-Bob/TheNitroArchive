function wrestlerCard(data) {
  this.element = document.createElement("div");
  this.element.className = "wrestler";

  const mapping = {
    "Wrestler": "name",
    "Other Names": "otherNames",
    "Status": "status",
    "Retirement Date": "retirementDate",
    "Date of death": "deathDate",
    "Time at WCW": "wcwDates",
    "Other promotions": "otherPromotions",
    "Notes": "notes",
    "Where are they now": "whereNow"
  };

  const detailsContainer = document.createElement("div");
  detailsContainer.className = "details";

  for (let key in mapping) {
    const value = data[key] ? data[key].trim() : "";

    if (key === "Wrestler") {
      const picfield = document.createElement("div");
      picfield.className = "field image";

      const imageValue = document.createElement("img");
      imageValue.className = "wrestler-image";
      imageValue.src = "./images/" + value + ".png";
      imageValue.onerror = function () {
        if (this.src.indexOf("_placeholder.png") === -1) {
          this.src = "./images/_placeholder.png";
        } else {
          this.parentElement.classList.add("hidden-field");
        }
      };
      picfield.appendChild(imageValue);
      this.element.appendChild(picfield);
    }

    if (value !== "") {
      const field = document.createElement("div");
      field.className = "field " + mapping[key];
      if (key === "Wrestler") {
        const nameValue = document.createElement("div");
        nameValue.className = "field-value";
        nameValue.textContent = value;
        field.appendChild(nameValue);
        this.element.appendChild(field);
      } else {
        const title = document.createElement("div");
        title.className = "field-title";
        title.textContent = key;

        const content = document.createElement("div");
        content.className = "field-value";
        if (key === "Status" || key === "Other promotions") {
          const span = document.createElement("span");
          span.textContent = value;
          content.appendChild(span);
        } else {
          content.textContent = value;
        }

        field.appendChild(title);
        field.appendChild(content);
        detailsContainer.appendChild(field);
      }
    } else {
      if (key === "Wrestler") {
        const nameDiv = document.createElement("div");
        nameDiv.className = "field name hidden-field";
        const nameValue = document.createElement("div");
        nameValue.className = "field-value";
        nameDiv.appendChild(nameValue);
        this.element.appendChild(nameDiv);
      } else {
        const field = document.createElement("div");
        field.className = "field " + mapping[key] + " hidden-field";
        const title = document.createElement("div");
        title.className = "field-title";
        title.textContent = key;
        const content = document.createElement("div");
        content.className = "field-value";
        field.appendChild(title);
        field.appendChild(content);
        detailsContainer.appendChild(field);
      }
    }
  }

  this.element.appendChild(detailsContainer);
}

const container = document.getElementById("wrestlerContainer");
const loader = document.getElementById("loader");

const cards = [];
wrestlers.forEach(function (w) {
  const card = new wrestlerCard(w);
  cards.push(card);
});

// Render cards in batches to show throbber
function renderBatch(index) {
  const batchSize = 20;
  const end = Math.min(index + batchSize, cards.length);
  for (let i = index; i < end; i++) {
    container.appendChild(cards[i].element);
  }
  if (end < cards.length) {
    setTimeout(function () { renderBatch(end); }, 16);
  } else {
    loader.style.display = "none";
    insertAnchors();
  }
}

renderBatch(0);

const searchBox = document.getElementById("searchBox");
searchBox.addEventListener("input", function () {
  const query = this.value.toLowerCase();
  const cards = container.getElementsByClassName("wrestler");

  Array.from(cards).forEach(function (card) {
    const text = card.textContent.toLowerCase();
    if (text.includes(query)) {
      card.style.display = "";
    } else {
      card.style.display = "none";
    }
  });
});

function insertAnchors() {
  const nameElements = document.querySelectorAll(".name");
  const insertedAnchors = new Set();
  let numAnchorInserted = false;

  nameElements.forEach(function (nameElement) {
    let nameText = nameElement.textContent.trim();
    if (!nameText) return;

    const ignoredPrefix = "The ";

    if (
      nameText.length > ignoredPrefix.length &&
      nameText.substring(0, ignoredPrefix.length).toLowerCase() === ignoredPrefix.toLowerCase()
    ) {
      nameText = nameText.substring(ignoredPrefix.length).trim();
      if (!nameText) return;
    }

    const firstChar = nameText.charAt(0);
    const isNumeric = firstChar.match(/[0-9]/);

    if (isNumeric && !numAnchorInserted) {
      const anchor = document.createElement("a");
      anchor.id = "NUM";
      anchor.style.position = "absolute";
      anchor.style.visibility = "hidden";
      nameElement.parentNode.insertBefore(anchor, nameElement);
      numAnchorInserted = true;
      return;
    }

    const firstLetter = firstChar.toUpperCase();

    if (firstLetter.match(/[A-Z]/) && !insertedAnchors.has(firstLetter)) {
      const anchor = document.createElement("a");
      anchor.id = firstLetter;
      anchor.style.position = "absolute";
      anchor.style.visibility = "hidden";
      nameElement.parentNode.insertBefore(anchor, nameElement);
      insertedAnchors.add(firstLetter);
    }
  });

  const logAnchors = (numAnchorInserted ? ["NUM"] : []).concat(
    Array.from(insertedAnchors).sort()
  );

  if (logAnchors.length > 0) {
    console.log(
      "Scroll Indexer: Successfully inserted anchors for: " + logAnchors.join(", ")
    );
  }
}
