async function generate() {
  const text = document.getElementById("inputText").value;

  const res = await fetch(window.location.origin +"/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text })
  });

  // ✅ ADD THIS CHECK
if (!res.ok) {
  const text = await res.text();
  console.error("Server error:", text);
  alert("Server error. Check console.");
  return;
}

  const data = await res.json();

  document.getElementById("output").classList.remove("hidden");

  // Insights
  const insightsEl = document.getElementById("insights");
  insightsEl.innerHTML = "";
  data.insights.forEach(i => {
    const li = document.createElement("li");
    li.textContent = i;
    insightsEl.appendChild(li);
  });

  // Questions
  const qEl = document.getElementById("questions");
  qEl.innerHTML = "";
  data.questions.forEach(q => {
    const li = document.createElement("li");
    li.textContent = q;
    qEl.appendChild(li);
  });

  // Starters
  const startersEl = document.getElementById("starters");
  startersEl.innerHTML = "";
  data.starters.forEach(s => {
    const btn = document.createElement("button");
    btn.textContent = s;
    btn.onclick = () => {
      document.getElementById("userThought").value = s;
    };
    startersEl.appendChild(btn);
  });
}