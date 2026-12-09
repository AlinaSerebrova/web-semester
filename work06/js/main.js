"use strict";

const movies = [
  { id: 1, title: "Дюна", genre: "фантастика", duration: 155, showtime: "2026-06-12T18:00", hall: "Зал 1" },
  { id: 2, title: "Оппенгеймер", genre: "драма", duration: 180, showtime: "2026-06-12T20:30", hall: "Зал 2" },
  { id: 3, title: "Барби", genre: "комедия", duration: 114, showtime: "2026-06-13T16:00", hall: "Зал 1" },
  { id: 4, title: "Тихое место", genre: "триллер", duration: 100, showtime: "2026-06-13T21:00", hall: "Зал 3" },
  { id: 5, title: "Головоломка 2", genre: "анимация", duration: 96, showtime: "2026-06-14T12:00", hall: "Зал 2" },
  { id: 6, title: "Интерстеллар", genre: "фантастика", duration: 169, showtime: "2026-06-14T18:45", hall: "Зал 3" },
  { id: 7, title: "Джокер", genre: "драма", duration: 122, showtime: "2026-06-15T19:15", hall: "Зал 1" },
  { id: 8, title: "Джон Уик 4", genre: "триллер", duration: 169, showtime: "2026-06-15T21:30", hall: "Зал 2" }
];

const genreSelect = document.querySelector("#genre");
const maxDurationIn = document.querySelector("#maxDuration");
const filterStatus = document.querySelector("#filterStatus");
const moviesList = document.querySelector("#movies");

const selectedMovieEl = document.querySelector("#selectedMovie");
const showtimeInput = document.querySelector("#showtime");
const clockEl = document.querySelector("#clock");
const startTimerBtn = document.querySelector("#startTimer");

const ticketText = document.querySelector("#ticketText");
const copyTicketBtn = document.querySelector("#copyTicket");
const copyStatus = document.querySelector("#copyStatus");

let selectedMovie = null;
let timerId = null;

function filterMovies() {
  const genre = genreSelect.value;
  const rawMax = maxDurationIn.value.trim();
  let maxDuration = Infinity;

  if (rawMax !== "") {
    const num = Number(rawMax);
    if (!Number.isFinite(num) || num <= 0) {
      filterStatus.textContent = "Длительность должна быть положительным числом";
      moviesList.innerHTML = "";
      return;
    }
    maxDuration = num;
  }

  const visible = movies.filter(m => (genre === "" || m.genre === genre) && m.duration <= maxDuration);
  renderMovies(visible);
  
  if (visible.length) {
    filterStatus.textContent = "Найдено фильмов: " + visible.length;
  } else {
    filterStatus.textContent = "Ничего не найдено";
  }
}

function renderMovies(list) {
  moviesList.innerHTML = "";
  list.forEach(function(m) {
    const li = document.createElement("li");
    li.textContent = m.title + " — " + m.genre + ", " + m.duration + " мин, " + m.hall + " ";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Выбрать";
    btn.addEventListener("click", function() { selectMovie(m); });
    li.append(btn);
    moviesList.append(li);
  });
}

function parts(ms) {
  let s = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(s / 86400); s %= 86400;
  const hours = Math.floor(s / 3600); s %= 3600;
  const minutes = Math.floor(s / 60);
  return days + " д " + hours + " ч " + minutes + " мин " + (s % 60) + " с";
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  const target = new Date(showtimeInput.value).getTime();
  if (!Number.isFinite(target)) {
    clockEl.textContent = "Укажите корректную дату и время";
    return;
  }

  function tick() {
    const left = target - Date.now();
    if (left <= 0) {
      clockEl.textContent = "Сеанс начался";
      stopTimer();
      return false;
    }
    clockEl.textContent = parts(left);
    return true;
  }

  if (tick()) timerId = setInterval(tick, 1000);
}

function formatShowtime(iso) {
  const d = new Date(iso);
  return d.toLocaleString("ru-RU", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function selectMovie(movie) {
  selectedMovie = movie;
  selectedMovieEl.textContent = "Выбран: " + movie.title + " — " + movie.hall + ", " + formatShowtime(movie.showtime);
  showtimeInput.value = movie.showtime;
  ticketText.value = "Фильм: " + movie.title + "\nСеанс: " + formatShowtime(movie.showtime) + "\nЗал: " + movie.hall;
  copyStatus.textContent = "";
  startTimer();
}

async function copyTicket() {
  if (!selectedMovie) {
    copyStatus.textContent = "Сначала выберите фильм";
    return;
  }
  if (!ticketText.value.trim()) {
    copyStatus.textContent = "Нет данных для копирования";
    return;
  }
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      throw new Error("Нет доступа");
    }
    await navigator.clipboard.writeText(ticketText.value);
    copyStatus.textContent = "Билет скопирован";
  } catch (e) {
    ticketText.focus();
    ticketText.select();
    copyStatus.textContent = "Скопируйте выделенное вручную: Ctrl+C или Cmd+C";
  }
}

genreSelect.addEventListener("change", filterMovies);
maxDurationIn.addEventListener("input", filterMovies);
startTimerBtn.addEventListener("click", startTimer);
copyTicketBtn.addEventListener("click", copyTicket);

filterMovies();