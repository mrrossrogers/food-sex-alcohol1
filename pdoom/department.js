(() => {
  const lines = [
    "Your continued existence is important to us. Please remain on the line.",
    "Your appeal has been received. We were hoping you’d let it go.",
    "Please keep a copy of this decision for the remainder of your records.",
    "We have extended the deadline. You now have until yesterday.",
    "Your feedback is anonymous. Thank you, Gary.",
    "The Department is closed for lunch. This was your idea.",
  ];
  const footer = document.querySelector("[data-department]");
  if (!footer) return;
  const style = document.createElement("style");
  style.textContent = `
 footer[data-department]{display:block;border-top:1px solid;margin:28px 0 0;padding:20px 0 24px;text-align:center;font:400 14px/21px "IBM Plex Sans",Arial,sans-serif;letter-spacing:0}
 footer[data-department] strong,footer[data-department] span{display:block;text-wrap:balance}
 footer[data-department] span{margin:5px 0}
 footer[data-department] a{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:transparent;color:inherit;width:auto;font:700 14px/20px "IBM Plex Sans",Arial,sans-serif;text-decoration:underline;text-underline-offset:3px;margin:0;padding:6px;min-height:44px}
 footer[data-department] svg{flex:none}
 footer[data-department] small{display:block;font:inherit;letter-spacing:0}
 `;
  document.head.append(style);
  footer.insertAdjacentHTML(
    "beforeend",
    `<strong>Administered by the Department of Human Retention</strong>
 <span data-line></span>
 <a href="https://www.youtube.com/@DepartmentOfHumanRetention" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" width="21" height="16" viewBox="0 0 24 18"><path fill="currentColor" fill-rule="evenodd" d="M4 1Q1 1 1 5V13Q1 17 4 17H20Q23 17 23 13V5Q23 1 20 1ZM10 5L17 9L10 13Z"/></svg>Watch Department briefings on YouTube</a>
 <small>A work of satire.</small>`,
  );
  let index = -1;
  function rotate() {
    try {
      index =
        Number(localStorage.getItem("dhr.footer.next")) % lines.length || 0;
      localStorage.setItem(
        "dhr.footer.next",
        String((index + 1) % lines.length),
      );
    } catch {
      index = (index + 1) % lines.length;
    }
    footer.querySelector("[data-line]").textContent = lines[index];
  }
  rotate();
  window.addEventListener("reaudit-completed", rotate);
})();
