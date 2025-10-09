function parseEventText(eventText) {
  const regex = /^([\d:apm\s]+) to ([\d:apm\s]+),.*Calendar:\s*([^,]+),.*\s(\d{1,2} \w+ 2025)$/i;
  const match = eventText.match(regex);

  if (!match) return null; // discard events that don't match

  const startStr = match[1].trim();
  const endStr = match[2].trim();
  const calendar = match[3].trim();
  const dateStr = match[4].trim();

  if (calendar.toLowerCase() === "Lauren Rowe") {
    return null;
  }

  // Convert start/end to hours
  const hoursSpent = computeHours(startStr, endStr);

  return {
    date: dateStr,
    hours: hoursSpent
  };
}

// Robust function to handle overnight events (crossing midnight)
function computeHours(start, end) {
  function toMinutes(t) {
    const match = t.match(/(\d+)(?::(\d+))?\s*(am|pm)?/i);
    if (!match) return 0;

    let h = parseInt(match[1], 10);
    let m = match[2] ? parseInt(match[2], 10) : 0;
    let ap = match[3] ? match[3].toLowerCase() : null;

    if (ap) {
      if (ap === "pm" && h < 12) h += 12;
      if (ap === "am" && h === 12) h = 0;
    }
    return h * 60 + m;
  }

  let startMins = toMinutes(start);
  let endMins = toMinutes(end);

  // Handle crossing midnight
  if (endMins < startMins) endMins += 24 * 60;

  return (endMins - startMins) / 60;
}

function calculateDayTotals() {
  // Grab all event time blocks
  let events = document.querySelectorAll(".XuJrye");

  // Map totals by date column
  let totalsPerDay = {};

  events.forEach(ev => {
    let timeStr = ev.textContent.trim();
    // console.log(timeStr)
    let cleanedEvent = parseEventText(timeStr)

    // Skip null results
    if (!cleanedEvent) return;

    // Sum hours per day
    const date = cleanedEvent.date;
    const hours = cleanedEvent.hours;

    if (!totalsPerDay[date]) totalsPerDay[date] = 0;
    totalsPerDay[date] += hours;
  });

  const keys = Object.keys(totalsPerDay);
  // console.log(totalsPerDay)

  let dateHeaders = document.querySelectorAll(".pg6Wvd");
  const indexToDay = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]


  let fullDateHeaders = document.querySelectorAll(".hI2jVc");


  for (let i = 0; i < fullDateHeaders.length; i++) {
    const header = fullDateHeaders[i].ariaLabel;

    const dayMatch = header.match(/^[A-Za-z]+/);
    const numMatch = header.match(/(\d{1,2})/);

    const dateDay = dayMatch ? dayMatch[0].slice(0, 3).toUpperCase() : "";
    const dateNumber = numMatch ? numMatch[1] : "";

    // match the current date to the totalPerDay if there was work for that day 
    const matchKey = Object.keys(totalsPerDay).find(key => key.startsWith(dateNumber + " "));

    if (matchKey) {
      // change the header to include the time 
      const dayIndex = indexToDay.indexOf(dateDay); 
      dateHeaders[dayIndex].textContent = indexToDay[dayIndex] + " " + totalsPerDay[matchKey]
    } 
  }

}

// Run periodically to catch calendar updates
setInterval(calculateDayTotals, 5000);

console.log("Calendar Extension active!");
