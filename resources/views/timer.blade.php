<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pomodoro</title>
  <link rel="stylesheet" href="{{ asset('style.css') }}">
</head>
<body data-phase="focus">
  <main>
    <h1>Pomodoro</h1>

    <div class="ring" id="ring">
      <div class="face">
        <p id="phase" aria-live="polite">Focus</p>
        <p id="time" role="timer">25:00</p>
        <p id="round">Round 1 of 4</p>
      </div>
    </div>

    <div class="dots" aria-hidden="true"><span></span><span></span><span></span><span></span></div>

    <div class="controls">
      <button type="button" id="toggle">Start</button>
      <button type="button" id="reset">Reset</button>
    </div>

    <div class="presets">
      <button type="button" data-preset="15,3,12">15 / 3</button>
      <button type="button" data-preset="25,5,20">25 / 5</button>
      <button type="button" data-preset="50,10,30">50 / 10</button>
    </div>

    <form id="settings">
      <label>Focus <input name="focus" type="number" min="1" max="180" value="25"></label>
      <label>Short break <input name="shortBreak" type="number" min="1" max="60" value="5"></label>
      <label>Long break <input name="longBreak" type="number" min="1" max="60" value="20"></label>
    </form>

    <p class="hint">Times in minutes. Changing them resets the timer.</p>
  </main>

    <script src="{{ asset('timer.js') }}"></script>
    <script src="{{ asset('app.js') }}"></script>
</body>
</html>
