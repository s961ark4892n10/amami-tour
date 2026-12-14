
// =====================================
// 基本設定
// =====================================

// 奄美市名瀬周辺の座標
const latitude = 28.377;
const longitude = 129.493;

let currentWeatherCode = null;
let currentRainProbability = null;
let forecastData = [];
let userLocation = null;


// =====================================
// 天気コードの変換
// =====================================

function getWeatherName(code) {

    if (code === null || code === undefined) return "不明";

    if (code === 0) return "晴れ";
    if (code === 1) return "おおむね晴れ";
    if (code === 2) return "一部曇り";
    if (code === 3) return "曇り";

    if (code === 45 || code === 48) return "霧";

    if (code >= 51 && code <= 57) return "霧雨";
    if (code >= 61 && code <= 67) return "雨";
    if (code >= 71 && code <= 77) return "雪";
    if (code >= 80 && code <= 82) return "にわか雨";
    if (code === 85 || code === 86) return "にわか雪";
    if (code >= 95) return "雷雨";

    return "不明";
}


function getWeatherIcon(code) {

    if (code === null || code === undefined) return "❔";

    if (code === 0) return "☀️";
    if (code === 1 || code === 2) return "🌤️";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code === 85 || code === 86) return "❄️";
    if (code >= 95) return "⛈️";

    return "❔";
}


// =====================================
// 時刻表示
// =====================================

function formatTime(time) {

    const hour = Number(time.slice(11, 13));

    return hour + "時";
}


// =====================================
// 天気情報の取得
// =====================================

async function getWeather() {

    const status =
        document.getElementById("weather-status");

    const refreshButton =
        document.getElementById("refresh-weather");

    const planButton =
        document.getElementById("plan-button");

    status.textContent = "天気情報を取得しています...";

    refreshButton.disabled = true;
    planButton.disabled = true;

    // 古い観光プランを消去
    document.getElementById("plan-result").textContent = "";

    // 古い気象データを初期化
    currentWeatherCode = null;
    currentRainProbability = null;
    forecastData = [];

    document.getElementById("weather-text").textContent = "--";
    document.getElementById("temperature").textContent = "-- ℃";
    document.getElementById("rain").textContent = "-- %";
    document.getElementById("max-rain").textContent = "-- %";

    document.getElementById("forecast-list").textContent =
        "天気予報を取得しています...";

    document.getElementById("rain-chart").innerHTML = "";

    document.getElementById("weather-advice").textContent =
        "天候の変化を確認しています...";


    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,weather_code" +
        "&hourly=temperature_2m,weather_code,precipitation_probability" +
        "&timezone=Asia%2FTokyo" +
        "&forecast_days=2";


    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("気象情報の取得に失敗しました");
        }

        const data = await response.json();

        currentWeatherCode =
            data.current.weather_code;


        // 現在の天気

        document.getElementById("weather-text").textContent =
            getWeatherIcon(currentWeatherCode) + " " +
            getWeatherName(currentWeatherCode);


        // 現在の気温

        document.getElementById("temperature").textContent =
            data.current.temperature_2m + " ℃";


        // 現在時刻帯の降水確率

        const currentHour =
            data.current.time.slice(0, 13) + ":00";

        const index =
            data.hourly.time.indexOf(currentHour);

        currentRainProbability =
            data.hourly.precipitation_probability[index] ?? null;


        document.getElementById("rain").textContent =
            currentRainProbability !== null
                ? currentRainProbability + " %"
                : "-- %";


        // 現在時刻より後の6時間分を取得

        const startIndex =
            data.hourly.time.findIndex(
                time => time > data.current.time
            );

        if (startIndex === -1) {
            throw new Error("時間別予報が見つかりません");
        }

        for (
            let i = startIndex;
            i < startIndex + 6 && i < data.hourly.time.length;
            i++
        ) {

            forecastData.push({

                time: data.hourly.time[i],

                temperature:
                    data.hourly.temperature_2m[i],

                weatherCode:
                    data.hourly.weather_code[i],

                rain:
                    data.hourly.precipitation_probability[i]

            });

        }


        // 取得時刻の表示

        status.textContent =
            "気象データの時刻：" +
            data.current.time.replace("T", " ") +
            "（日本時間）";


        // 各機能の実行

        displayForecast();
        displayRainChart();
        displayWeatherAdvice();

        if (typeof refreshSmartPlan === "function") {

            refreshSmartPlan();

        }

        planButton.disabled = false;


    } catch (error) {

        currentWeatherCode = null;
        currentRainProbability = null;
        forecastData = [];

        status.textContent =
            "天気情報を取得できませんでした。再度更新してください。";

        document.getElementById("weather-text").textContent = "--";
        document.getElementById("temperature").textContent = "-- ℃";
        document.getElementById("rain").textContent = "-- %";
        document.getElementById("max-rain").textContent = "-- %";

        document.getElementById("forecast-list").textContent =
            "天気予報を取得できませんでした。";

        document.getElementById("rain-chart").innerHTML = "";

        document.getElementById("weather-advice").textContent =
            "天候を判断できません。";

        console.error(error);

    } finally {

        refreshButton.disabled = false;

    }

}


// =====================================
// 6時間の天気予報を表示
// =====================================

function displayForecast() {

    const container =
        document.getElementById("forecast-list");

    container.innerHTML = "";

    forecastData.forEach(function (forecast) {

        container.innerHTML += `

            <div class="forecast-card">

                <p class="forecast-time">
                    ${formatTime(forecast.time)}
                </p>

                <div class="forecast-icon">
                    ${getWeatherIcon(forecast.weatherCode)}
                </div>

                <p class="forecast-name">
                    ${getWeatherName(forecast.weatherCode)}
                </p>

                <p class="forecast-temp">
                    ${forecast.temperature ?? "--"}℃
                </p>

                <p class="forecast-rain">
                    降水 ${forecast.rain ?? "--"}%
                </p>

            </div>

        `;

    });

}


// =====================================
// 降水確率グラフ
// =====================================

function displayRainChart() {

    const chart =
        document.getElementById("rain-chart");

    chart.innerHTML = "";

    forecastData.forEach(function (forecast) {

        let barClass = "bar";

        if (forecast.rain >= 60) {

            barClass += " bar-high";

        } else if (forecast.rain >= 30) {

            barClass += " bar-medium";

        }

        const height =
            Number.isFinite(forecast.rain)
                ? Math.max(0, Math.min(100, forecast.rain))
                : 0;


        chart.innerHTML += `

            <div class="chart-column">

                <p class="bar-value">
                    ${forecast.rain ?? "--"}%
                </p>

                <div class="bar-track">

                    <div class="${barClass}"
                         style="height: ${height}%">
                    </div>

                </div>

                <p class="bar-label">
                    ${formatTime(forecast.time)}
                </p>

            </div>

        `;

    });

}


// =====================================
// 最大降水確率の計算
// =====================================

function getMaxRain() {

    const values = forecastData
        .map(forecast => forecast.rain)
        .filter(value => Number.isFinite(value));

    if (values.length === 0) {
        return null;
    }

    return Math.max(...values);

}


// =====================================
// 天候による観光条件の判定
// =====================================

function judgeWeather(code, rain) {

    // 雷雨は降水確率に関係なく安全優先

    if (code !== null && code >= 95) {
        return "danger";
    }

    // 霧、雨、雪など

    if (code !== null && code >= 45) {
        return "indoor";
    }

    // 降水確率60%以上

    if (Number.isFinite(rain) && rain >= 60) {
        return "indoor";
    }

    // データ不足

    if (!Number.isFinite(code) || !Number.isFinite(rain)) {
        return "unknown";
    }

    // 降水確率30%以上

    if (rain >= 30) {
        return "mixed";
    }

    return "outdoor";

}


// =====================================
// 天気の変化に関するアドバイス
// =====================================

function displayWeatherAdvice() {

    const maxRain = getMaxRain();

    document.getElementById("max-rain").textContent =
        maxRain !== null ? maxRain + " %" : "-- %";

    const advice =
        document.getElementById("weather-advice");


    const currentType =
        judgeWeather(
            currentWeatherCode,
            currentRainProbability
        );


    const futureTypes =
        forecastData.map(forecast =>
            judgeWeather(
                forecast.weatherCode,
                forecast.rain
            )
        );


    if (
        currentType === "danger" ||
        futureTypes.includes("danger")
    ) {

        advice.textContent =
            "⚠️ 雷雨の可能性があります。安全を優先し、最新の気象情報を確認してください。";

    } else if (
        currentType === "outdoor" &&
        futureTypes.includes("indoor")
    ) {

        advice.textContent =
            "☔ 現在は屋外観光向きですが、今後天候が悪化する可能性があります。";

    } else if (
        currentType === "indoor" &&
        futureTypes.includes("outdoor")
    ) {

        advice.textContent =
            "🌤️ 今後、屋外観光に適した天候になる可能性があります。";

    } else if (futureTypes.includes("indoor")) {

        advice.textContent =
            "☔ 雨などに備え、屋内施設を観光プランに取り入れましょう。";

    } else if (futureTypes.includes("unknown")) {

        advice.textContent =
            "一部の予報が取得できていません。最新の天気をご確認ください。";

    } else if (futureTypes.includes("mixed")) {

        advice.textContent =
            "🌦️ 天候が変化する可能性があります。雨具を準備しましょう。";

    } else {

        advice.textContent =
            "☀️ 今後の予報は比較的屋外観光に適しています。";

    }

}


// =====================================
// 観光プランの内容
// =====================================

function getPlanDetails(type) {

    const plans = {

        outdoor: {

            title: "☀️ 屋外観光中心プラン",

            description:
                "海岸散策や展望台、自然観察などがおすすめです。",

            example:
                "あやまる岬、土盛海岸、大浜海浜公園"

        },

        mixed: {

            title: "🌤️ 屋外・屋内組み合わせプラン",

            description:
                "天候の変化に備え、屋外観光と屋内施設を組み合わせましょう。",

            example:
                "海岸散策と奄美博物館などの組み合わせ"

        },

        indoor: {

            title: "☔ 屋内観光中心プラン",

            description:
                "雨や天候の悪化に備え、屋内施設を中心に観光しましょう。",

            example:
                "奄美博物館、奄美パークの屋内展示施設"

        },

        danger: {

            title: "⚠️ 安全確保優先",

            description:
                "屋外活動や不要な移動を避け、気象情報や警報を確認してください。",

            example:
                "安全な建物で待機し、観光予定を見直す"

        },

        unknown: {

            title: "天候の判断ができません",

            description:
                "予報データが不足しているため、最新の気象情報を確認してください。",

            example:
                "天気情報を確認してから観光する"

        }

    };

    return plans[type];

}


// =====================================
// 時間帯別観光プランの作成
// =====================================

function createPlan() {

    const result =
        document.getElementById("plan-result");


    if (
        currentWeatherCode === null ||
        forecastData.length === 0
    ) {

        result.textContent =
            "天気情報を取得できていません。";

        return;

    }


    const maxRain = getMaxRain();

    const currentType =
        judgeWeather(
            currentWeatherCode,
            currentRainProbability
        );

    const currentPlan =
        getPlanDetails(currentType);


    let html = `

        <div class="plan-summary">

            <h3>現在の観光条件</h3>

            <p>
                現在の天気：
                ${getWeatherIcon(currentWeatherCode)}
                ${getWeatherName(currentWeatherCode)}
            </p>

            <p>
                現在時刻帯の降水確率：
                ${currentRainProbability ?? "--"}%
            </p>

            <p>
                今後6時間の最大降水確率：
                ${maxRain ?? "--"}%
            </p>

            <strong>${currentPlan.title}</strong>

            <p>${currentPlan.description}</p>

        </div>

        <h3>今後の時間帯別観光プラン</h3>

    `;


    // 同じ観光条件が続く時間帯をまとめる

    const groups = [];

    forecastData.forEach(function (forecast) {

        const type =
            judgeWeather(
                forecast.weatherCode,
                forecast.rain
            );

        const lastGroup =
            groups[groups.length - 1];


        if (lastGroup && lastGroup.type === type) {

            lastGroup.forecasts.push(forecast);

        } else {

            groups.push({

                type: type,

                forecasts: [forecast]

            });

        }

    });


    // 時間帯別のプランを表示

    groups.forEach(function (group) {

        const plan =
            getPlanDetails(group.type);

        const first =
            group.forecasts[0];

        const last =
            group.forecasts[group.forecasts.length - 1];


        const timeLabel =
            first.time === last.time

                ? formatTime(first.time) + "の予報"

                : formatTime(first.time) + " ～ " +
                  formatTime(last.time) + "の予報";


        const rainValues =
            group.forecasts
                .map(item => item.rain)
                .filter(value => Number.isFinite(value));

        const groupMaxRain =
            rainValues.length > 0
                ? Math.max(...rainValues)
                : "--";


        html += `

            <div class="plan-card plan-${group.type}">

                <p class="plan-time">
                    ${timeLabel}
                </p>

                <h3>${plan.title}</h3>

                <p>
                    最大降水確率：${groupMaxRain}%
                </p>

                <p>${plan.description}</p>

                <p>
                    <strong>観光候補：</strong>
                    ${plan.example}
                </p>

            </div>

        `;

    });


    // 代替観光プラン

    const hasDanger =
        currentType === "danger" ||
        groups.some(group => group.type === "danger");


    if (hasDanger) {

        html += `

            <div class="alternative-plan">

                <h3>⚠️ 悪天候時の対応</h3>

                <p>
                    雷雨などの危険な天候が予想されています。
                    安全な場所で待機し、
                    観光の再開は最新の気象情報を確認して判断してください。
                </p>

            </div>

        `;

    } else {

        html += `

            <div class="alternative-plan">

                <h3>☔ 天候が変化した場合の代替プラン</h3>

                <p>
                    屋外観光中に雨が降った場合は、
                    奄美博物館や奄美パークの屋内展示施設などへの
                    変更を検討してください。
                </p>

                <p>
                    天候が回復した場合は、
                    海岸や展望台などの屋外観光を検討できます。
                </p>

                <p class="note">
                    ※ 施設の営業時間・休館日・移動時間は
                    別途確認してください。
                </p>

            </div>

        `;

    }


    result.innerHTML = html;

}


// =====================================
// 現在地の取得
// =====================================

function getLocation() {

    const result =
        document.getElementById("location-result");


    if (!navigator.geolocation) {

        result.textContent =
            "現在地取得に対応していません。";

        return;

    }


    result.textContent =
        "現在地を取得しています...";


    navigator.geolocation.getCurrentPosition(

        function (position) {

            userLocation = {

                latitude: position.coords.latitude,

                longitude: position.coords.longitude

            };


    // 地図と観光スポットの距離情報を更新

    if (typeof updateCurrentLocationMap === "function") {

        updateCurrentLocationMap();

    }

    if (typeof refreshSmartPlan === "function") {

    refreshSmartPlan();

    }


            result.textContent =
                "緯度：" +
                userLocation.latitude.toFixed(5) +
                "　経度：" +
                userLocation.longitude.toFixed(5);

        },

        function () {

            result.textContent =
                "現在地を取得できませんでした。位置情報の許可を確認してください。";

        },

        {
            timeout: 10000
        }

    );

}


// =====================================
// ボタンの設定
// =====================================

document.getElementById("refresh-weather")
    .addEventListener("click", getWeather);



document.getElementById("plan-button")
    .addEventListener("click", function () {

        if (typeof createSmartPlan === "function") {

            createSmartPlan();

        } else {

            createPlan();

        }

    });



document.getElementById("location-button")
    .addEventListener("click", getLocation);


// =====================================
// ページを開いたときの処理
// =====================================

getWeather();
