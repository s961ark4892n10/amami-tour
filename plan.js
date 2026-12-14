
// =====================================
// 観光スポットを距離順に並べ替える
// =====================================

function sortSpotsByDistance(targetSpots) {

    return [...targetSpots].sort(function (a, b) {

        const distanceA = getSpotDistance(a);
        const distanceB = getSpotDistance(b);

        return (distanceA ?? Infinity) -
               (distanceB ?? Infinity);

    });

}


// =====================================
// 天候に適した観光スポットを取得
// =====================================

function selectRecommendedSpots(type) {

    const outdoorSpots = sortSpotsByDistance(

        spots.filter(spot => spot.type === "outdoor")

    );

    const indoorSpots = sortSpotsByDistance(

        spots.filter(spot => spot.type === "indoor")

    );


    // 晴天時

    if (type === "outdoor") {

        return outdoorSpots.slice(0, 3);

    }


    // 天候が不安定な場合

    if (type === "mixed") {

        return [

            ...outdoorSpots.slice(0, 1),

            ...indoorSpots.slice(0, 2)

        ];

    }


    // 雨天時

    if (type === "indoor") {

        return indoorSpots.slice(0, 3);

    }


    // 雷雨・天候不明の場合

    return [];

}


// =====================================
// 観光スポットのカードを作成
// =====================================

function createRecommendationCard(spot) {

    const distance = getSpotDistance(spot);

    const distanceText =
        distance === null
            ? "距離情報なし"
            : `現在地から約 ${distance.toFixed(1)} km（直線距離）`;


    const typeText =
        spot.type === "indoor"
            ? "☔ 屋内観光"
            : "☀️ 屋外観光";


    const mapUrl =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent("鹿児島県奄美市 " + spot.name);


    return `

        <article class="recommendation-card">

            <div class="recommendation-icon">

                ${spot.icon}

            </div>

            <div class="recommendation-content">

                <span class="recommendation-type">

                    ${typeText}・${spot.area}地区

                </span>

                <h4>${getOfficialSiteLink(spot, spot.name)}</h4>

                <p>${spot.description}</p>

                <p class="recommendation-distance">

                    ${distanceText}

                </p>

                ${getOfficialSiteLink(spot, "公式サイト・観光案内 ↗")}

                <a href="${mapUrl}"
                   target="_blank"
                   rel="noopener noreferrer">

                    地図で確認する ↗

                </a>

            </div>

        </article>

    `;

}


// =====================================
// 時間帯別の観光プランを作成
// =====================================

function createTimePlan(timeLabel, type, rain) {

    const details = getPlanDetails(type);

    const recommendedSpots =
        selectRecommendedSpots(type);

    const rainText =
        Number.isFinite(rain)
            ? rain + "%"
            : "不明";


    let cards = "";


    if (type === "danger") {

        cards = `

            <p class="safety-message">

                雷雨が予想されています。
                観光や移動を控え、安全な建物内で
                最新の気象情報をご確認ください。

            </p>

        `;

    } else if (type === "unknown") {

        cards = `

            <p>

                天候を正確に判定できません。
                最新の気象情報をご確認ください。

            </p>

        `;

    } else {

        cards = recommendedSpots

            .map(createRecommendationCard)

            .join("");

    }


    return `

        <div class="plan-card plan-${type}">

            <div class="plan-time">

                ${timeLabel}

            </div>

            <h3>${details.title}</h3>

            <p>降水確率：${rainText}</p>

            <p>${details.description}</p>

            <div class="recommendation-list">

                ${cards}

            </div>

        </div>

    `;

}


// =====================================
// 日付を含む時刻表示
// =====================================

function formatPlanTime(time) {

    const month = Number(time.slice(5, 7));
    const day = Number(time.slice(8, 10));
    const hour = Number(time.slice(11, 13));

    return `${month}/${day} ${hour}時`;

}


// =====================================
// 天候・現在地連動型の観光プラン
// =====================================

function createSmartPlan() {

    const result =
        document.getElementById("plan-result");


    // 天気情報が取得されているか確認

    if (
        currentWeatherCode === null ||
        forecastData.length === 0
    ) {

        result.innerHTML = `

            <p>

                天気情報が取得できていません。
                天気情報を更新してから再度お試しください。

            </p>

        `;

        return;

    }


    // 現在の天候を判定

    const currentType = judgeWeather(

        currentWeatherCode,

        currentRainProbability

    );


    const maxRain = getMaxRain();

    const maxRainText =
        Number.isFinite(maxRain)
            ? maxRain + "%"
            : "不明";


    const currentRainText =
        Number.isFinite(currentRainProbability)
            ? currentRainProbability + "%"
            : "不明";


    const locationText = userLocation

        ? "現在地からの直線距離を考慮して候補を選択しています。"

        : "現在地が未取得のため、登録順で候補を表示しています。";


    let html = `

        <div class="plan-summary">

            <h3>観光プランの提案結果</h3>

            <p>

                現在の天気：
                ${getWeatherIcon(currentWeatherCode)}
                ${getWeatherName(currentWeatherCode)}

            </p>

            <p>

                現在時刻帯の降水確率：
                ${currentRainText}

            </p>

            <p>

                今後6時間の最大降水確率：
                ${maxRainText}

            </p>

            <p>${locationText}</p>

            <p class="note">

                気象情報は名瀬周辺の予報を使用しています。

            </p>

        </div>

    `;


    // 現在の観光プラン

    html += createTimePlan(

        "現在のおすすめ",

        currentType,

        currentRainProbability

    );


    // 今後6時間の天候を時間帯ごとに分類

    const groups = [];


    forecastData.forEach(function (item) {

        const type = judgeWeather(

            item.weatherCode,

            item.rain

        );


        const lastGroup = groups[groups.length - 1];


        if (lastGroup && lastGroup.type === type) {

            lastGroup.items.push(item);

        } else {

            groups.push({

                type: type,

                items: [item]

            });

        }

    });


    html += "<h3>今後の時間帯別観光プラン</h3>";


    groups.forEach(function (group) {

        const first = group.items[0];

        const last =
            group.items[group.items.length - 1];


        const timeLabel =
            first.time === last.time

                ? formatPlanTime(first.time)

                : formatPlanTime(first.time) +
                  " ～ " +
                  formatPlanTime(last.time);


        const rainValues = group.items

            .map(item => item.rain)

            .filter(value => Number.isFinite(value));


        const groupMaxRain =
            rainValues.length > 0

                ? Math.max(...rainValues)

                : null;


        html += createTimePlan(

            timeLabel,

            group.type,

            groupMaxRain

        );

    });


    // =====================================
    // 代替観光プラン
    // =====================================

    const hasDanger =

        currentType === "danger" ||

        groups.some(group => group.type === "danger");


    html += '<div class="alternative-plan">';

    html += "<h3>天候が変化した場合の代替プラン</h3>";


    if (hasDanger) {

        html += `

            <p class="safety-message">

                雷雨が予想される時間帯があります。
                危険な時間帯は観光や移動を控えてください。

            </p>

        `;

    } else {

        const alternativeType =
            currentType === "indoor"

                ? "outdoor"

                : "indoor";


        const alternativeSpots =
            selectRecommendedSpots(alternativeType);


        html += alternativeType === "indoor"

            ? "<p>雨が降り始めた場合の屋内観光候補です。</p>"

            : "<p>天候が回復した場合の屋外観光候補です。</p>";


        html += alternativeSpots

            .map(createRecommendationCard)

            .join("");

    }


    html += `

        <p class="note">

            ※ 提案内容は観光候補であり、
            移動時間や営業時間を考慮した確定旅程ではありません。
            実際の天候、道路状況、営業状況をご確認ください。

        </p>

    `;


    html += "</div>";


    result.innerHTML = html;

}


// =====================================
// 現在地取得後に観光プランを更新
// =====================================

function refreshSmartPlan() {

    const result =
        document.getElementById("plan-result");

    if (

        result &&

        result.querySelector(".plan-summary") &&

        currentWeatherCode !== null &&

        forecastData.length > 0

    ) {

        createSmartPlan();

    }

}
