const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector(".wpm");
const errorDisplay = document.querySelector(".error");

let interval;
let running = false;
let startTime;
let errorCount = 0;
let previousLength = 0;

const testStrings = [
    "The quick brown fox jumps over the lazy dog.",
    "Pack my box with five dozen liquor jugs.",
    "Two driven jocks help fax my big quiz.",
    "Sphinx of black quartz, judge my vow.",
    "How vexingly quick daft zebras jump!"
];

const topTimes = JSON.parse(localStorage.getItem("topTimes")) || [];

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    const elapsed = Date.now() - startTime;
    const minutes = Math.floor(elapsed / 60000); //gives total minutes passes: 60000 milliseconds = 1 minute
    const seconds = Math.floor((elapsed % 60000) / 1000); //gets remaining miliseconds after minutes are removed, then converts to seconds: 1000 milliseconds = 1 second
    const hundredths = Math.floor((elapsed % 1000) / 10); //gets remaining milliseconds after minutes and seconds are removed, then converts to hundredths: 10 milliseconds = 1 hundredth of a second
    theTimer.innerHTML = leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}

//Correctly formats times for display in the top times list
function formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const hundredths = Math.floor((ms % 1000) / 10);
    return leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}

// Save top times to localStorage
function saveTopTimes() {
    localStorage.setItem("topTimes", JSON.stringify(topTimes));
}

//updates the display of the top times on the page
function updateTopTimesDisplay() {
    var t1 = document.querySelector(".time-1");
    var t2 = document.querySelector(".time-2");
    var t3 = document.querySelector(".time-3");

    topTimes.sort(function(a, b) {
        return a - b;
    });

    // show top 3
    if (t1) {
        t1.innerHTML = "1. " + (topTimes[0] ? formatTime(topTimes[0]) : "N/A");
    }
    if (t2) {
        t2.innerHTML = "2. " + (topTimes[1] ? formatTime(topTimes[1]) : "N/A");
    }
    if (t3) {
        t3.innerHTML = "3. " + (topTimes[2] ? formatTime(topTimes[2]) : "N/A");
    }
}


// Match the text entered with the provided text on the page:
function spellCheck() {
    const textEntered = testArea.value;
    const originTextMatch = document.querySelector("#origin-text p").innerHTML.substring(0, textEntered.length);

    if (textEntered === document.querySelector("#origin-text p").innerHTML) {
        clearInterval(interval);
        testWrapper.style.borderColor = "#0cb723"; //green
        running = false;
        testArea.disabled = true;

        // Add time to top times if it's a new record
        const elapsed = Date.now() - startTime;
        topTimes.push(elapsed);
        topTimes.sort(function(a, b) {
            return a - b;
        });
        while (topTimes.length > 3) {
            topTimes.pop();
        }
        saveTopTimes();
        updateTopTimesDisplay();
    }

    else if (textEntered === originTextMatch) {
        testWrapper.style.borderColor = "#65ccf3"; //blue
    }

    else {
        testWrapper.style.borderColor = "#e90f0f"; //red
        // Only count error if text length increased (new character typed, not deleted)
        if (textEntered.length > previousLength) {
            errorCount++;
            errorDisplay.innerHTML = "Errors: " + errorCount;
        }
    }
    
    previousLength = textEntered.length;
}


// Start the timer:
function startTimer() {
    if (!running) {
        startTime = Date.now();
        running = true;
        interval = setInterval(runTimer, 10);
    }
}

// Calculate WPM:
function calculateWPM() {
    if (!startTime) return;

    const textEntered = testArea.value;
    const elapsed = Date.now() - startTime;
    const minutes = elapsed / 60000;

    const wordsTyped = textEntered.length / 5;
    const wpm = Math.floor(wordsTyped / minutes);

    wpmDisplay.innerHTML = "WPM: " + wpm;
}

// Reset everything:
function resetEverything() {
    clearInterval(interval);
    startTime = null;
    testArea.value = "";
    theTimer.innerHTML = "00:00:00";
    wpmDisplay.innerHTML = "WPM: 0";
    errorCount = 0;
    previousLength = 0;
    errorDisplay.innerHTML = "Errors: 0";
    running = false;
    testArea.disabled = false;
    testWrapper.style.borderColor = "#c8c8c8";
    document.querySelector("#origin-text p").innerHTML = testStrings[Math.floor(Math.random() * testStrings.length)];
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", startTimer);
testArea.addEventListener("input", spellCheck);
testArea.addEventListener("input", calculateWPM);
resetButton.addEventListener("click", resetEverything);

// Initialize on page load:
window.addEventListener("load", function () {
    testArea.value = "";
    testArea.disabled = false;
    testWrapper.style.borderColor = "#c8c8c8";
    document.querySelector("#origin-text p").innerHTML = testStrings[Math.floor(Math.random() * testStrings.length)];
    updateTopTimesDisplay();
});
