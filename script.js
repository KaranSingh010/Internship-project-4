/*==========================
        API KEY
===========================*/

const API_KEY = "ce30b641b45953e186b0dbc474eae489";

/*==========================
        DOM ELEMENTS
===========================*/

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const city = document.getElementById("city");
const country = document.getElementById("country");
const condition = document.getElementById("condition");
const currentDate = document.getElementById("currentDate");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const visibility = document.getElementById("visibility");
const airQuality = document.getElementById("airQuality");
const uvIndex = document.getElementById("uvIndex");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const rainChance = document.getElementById("rainChance");

/*==========================
        DATE
===========================*/

function updateDate() {

    const today = new Date();

    currentDate.innerHTML =
        today.toLocaleDateString("en-US", {

            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"

        });

}

updateDate();

/*==========================
        SEARCH
===========================*/

searchBtn.addEventListener("click", () => {

    const cityName = searchInput.value.trim();

    if (cityName === "") return;

    getWeather(cityName);

});

searchInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        getWeather(searchInput.value.trim());

    }

});

/*==========================
      GET CURRENT WEATHER
===========================*/

async function getWeather(cityName) {

    try {

        searchBtn.innerHTML = "Loading...";
        searchBtn.disabled = true;

        const response = await fetch(

            `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`

        );

        if (!response.ok) {

            throw new Error("City not found");

        }

        const data = await response.json();

        displayCurrentWeather(data);

        getForecast(

            data.coord.lat,
            data.coord.lon

        );

    }

    catch (error) {

        alert(error.message);

    }

    finally {

        searchBtn.innerHTML = "Search";
        searchBtn.disabled = false;

    }

}

/*==========================
    DISPLAY CURRENT WEATHER
===========================*/

function displayCurrentWeather(data) {

    temperature.innerHTML =
        Math.round(data.main.temp) + "°";

    city.innerHTML =
        data.name;

    country.innerHTML =
        data.sys.country;

    condition.innerHTML =
        data.weather[0].main;

    feelsLike.innerHTML =
        Math.round(data.main.feels_like) + "°";

    humidity.innerHTML =
        data.main.humidity + "%";

    windSpeed.innerHTML =
        Math.round(data.wind.speed * 3.6) + " km/h";

    pressure.innerHTML =
        data.main.pressure + " hPa";

    visibility.innerHTML =
        (data.visibility / 1000) + " km";

    sunrise.innerHTML =
        convertTime(data.sys.sunrise);

    sunset.innerHTML =
        convertTime(data.sys.sunset);

    /* OpenWeather Official Icon */

    weatherIcon.src =

    `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

}

/*==========================
        FORECAST API
===========================*/

async function getForecast(lat, lon) {

    try {

        const response = await fetch(

            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`

        );

        const data = await response.json();

        displayHourlyForecast(data.list);

        displayWeeklyForecast(data.list);

    }

    catch (error) {

        console.log(error);

    }

}

/*==========================
      HOURLY FORECAST
===========================*/

function displayHourlyForecast(list) {

    const hourlyContainer =

        document.querySelector(".hourly-container");

    hourlyContainer.innerHTML = "";

    list.slice(0, 8).forEach(item => {

        const card = document.createElement("div");

        card.className = "hour-card";

        const time = new Date(item.dt * 1000);

        card.innerHTML = `

            <p>

                ${time.toLocaleTimeString([],{
                    hour:"2-digit",
                    minute:"2-digit"
                })}

            </p>

            <img

            src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"

            alt="Weather">

            <h3>

                ${Math.round(item.main.temp)}°

            </h3>

            <span>

                ${Math.round(item.pop * 100)}%

            </span>

        `;

        hourlyContainer.appendChild(card);

    });

}

/*==========================
      WEEKLY FORECAST
===========================*/

function displayWeeklyForecast(list) {

    const forecastTable =
    document.querySelector(".forecast-table");

    forecastTable.innerHTML = "";

    const dailyForecast =
    list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.forEach(item => {

        const row =
        document.createElement("div");

        row.className =
        "forecast-row";

        const day =
        new Date(item.dt_txt);

        row.innerHTML = `

            <span>

                ${day.toLocaleDateString("en-US",{
                    weekday:"long"
                })}

            </span>

            <img

            src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"

            alt="Weather">

            <span>

                ${item.weather[0].main}

            </span>

            <span>

                ${Math.round(item.main.temp_max)}°
                /
                ${Math.round(item.main.temp_min)}°

            </span>

        `;

        forecastTable.appendChild(row);

    });

}

/*==========================
      CURRENT LOCATION
===========================*/

function getCurrentLocation() {

    if (!navigator.geolocation) {

        getWeather("New Delhi");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        async(position) => {

            const lat =
            position.coords.latitude;

            const lon =
            position.coords.longitude;

            const response =
            await fetch(

                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`

            );

            const data =
            await response.json();

            displayCurrentWeather(data);

            getForecast(lat, lon);

        },

        () => {

            getWeather("New Delhi");

        }

    );

}

/*==========================
      TIME CONVERTER
===========================*/

function convertTime(unix) {

    const date = new Date(unix * 1000);

    return date.toLocaleTimeString("en-US", {

        hour: "2-digit",
        minute: "2-digit"

    });

}

/*==========================
    CHANGE BACKGROUND
===========================*/

function changeBackground(weather) {

    const bg = document.querySelector(".background");

    switch (weather) {

        case "Clear":

            bg.style.background =
            "linear-gradient(135deg,#020817,#0F172A,#1E3A8A)";
            break;

        case "Clouds":

            bg.style.background =
            "linear-gradient(135deg,#111827,#334155,#475569)";
            break;

        case "Rain":

        case "Drizzle":

            bg.style.background =
            "linear-gradient(135deg,#020617,#1E293B,#334155)";
            break;

        case "Thunderstorm":

            bg.style.background =
            "linear-gradient(135deg,#000000,#111827,#312E81)";
            break;

        case "Snow":

            bg.style.background =
            "linear-gradient(135deg,#475569,#94A3B8,#E2E8F0)";
            break;

        case "Mist":

        case "Fog":

        case "Haze":

            bg.style.background =
            "linear-gradient(135deg,#1F2937,#374151,#4B5563)";
            break;

        default:

            bg.style.background =
            "linear-gradient(135deg,#020817,#0F172A,#1E293B)";

    }

}

/*==========================
 UPDATE EXTRA INFORMATION
===========================*/

function updateExtraData(data) {

    rainChance.innerHTML =
    Math.round((data.clouds.all || 0)) + "%";

    if (airQuality) {

        airQuality.innerHTML = "--";

    }

    if (uvIndex) {

        uvIndex.innerHTML = "--";

    }

    changeBackground(data.weather[0].main);

}

/*==========================
 MODIFY DISPLAY FUNCTION
===========================*/

/*
displayCurrentWeather() ke END me
ye line add kar dena:

updateExtraData(data);

*/

/*==========================
      START APP
===========================*/

window.addEventListener("load", () => {

    updateDate();

    getCurrentLocation();

});

/*==========================
      AUTO DATE UPDATE
===========================*/

setInterval(updateDate, 60000);

