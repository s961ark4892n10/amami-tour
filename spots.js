
// =====================================
// 奄美市の観光スポットデータ
// =====================================

const spots = [

    {
        name: "大浜海浜公園",
        area: "名瀬",
        address: "奄美市名瀬小宿",
        category: ["beach", "nature"],
        type: "outdoor",
        icon: "🏖️",
        image: "images/ohama.jpg",
        description: "美しい海や夕日を楽しめる海浜公園です。海岸散策などにおすすめです。"
    },

    {
        name: "奄美海洋展示館",
        area: "名瀬",
        address: "奄美市名瀬小宿",
        category: ["indoor"],
        type: "indoor",
        icon: "🐢",
        image: "images/aquarium.jpg",
        description: "奄美近海に生息する海の生き物について学べる展示施設です。"
    },

    {
        name: "奄美博物館",
        area: "名瀬",
        address: "奄美市名瀬長浜町",
        category: ["indoor", "culture"],
        type: "indoor",
        icon: "🏛️",
        image: "images/museum.jpg",
        description: "奄美の自然や歴史、文化について学ぶことができる博物館です。"
    },

    {
        name: "おがみ山公園",
        area: "名瀬",
        address: "奄美市名瀬",
        category: ["nature"],
        type: "outdoor",
        icon: "⛰️",
        image: "images/ogamiyama.jpg",
        description: "名瀬の市街地を見渡すことができる自然豊かな公園です。"
    },

    {
        name: "あやまる岬",
        area: "笠利",
        address: "奄美市笠利町須野",
        category: ["nature"],
        type: "outdoor",
        icon: "🌊",
        image: "images/ayamaru.jpg",
        description: "太平洋を一望できる景勝地です。美しい海と自然の景色を楽しめます。"
    },

    {
        name: "土盛海岸",
        area: "笠利",
        address: "奄美市笠利町宇宿",
        category: ["beach", "nature"],
        type: "outdoor",
        icon: "🏖️",
        image: "images/tomori.jpg",
        description: "透明度の高い海と白い砂浜が魅力の海岸です。"
    },

    {
        name: "奄美パーク",
        area: "笠利",
        address: "奄美市笠利町節田",
        category: ["indoor", "culture"],
        type: "indoor",
        icon: "🏛️",
        image: "images/amamipark.jpg",
        description: "奄美群島の自然や歴史、文化を紹介する観光施設です。"
    },

    {
        name: "田中一村記念美術館",
        area: "笠利",
        address: "奄美市笠利町節田",
        category: ["indoor", "culture"],
        type: "indoor",
        icon: "🎨",
        image: "images/isson.jpg",
        description: "奄美の自然を描いた画家、田中一村の作品を鑑賞できる美術館です。"
    },

    {
        name: "黒潮の森マングローブパーク",
        area: "住用",
        address: "奄美市住用町石原",
        category: ["nature"],
        type: "outdoor",
        icon: "🛶",
        image: "images/mangrove.jpg",
        description: "マングローブ林の自然観察やカヌー体験などが楽しめる施設です。"
    },

    {
        name: "モダマ群生地",
        area: "住用",
        address: "奄美市住用町東仲間",
        category: ["nature"],
        type: "outdoor",
        icon: "🌿",
        image: "images/modama.jpg",
        description: "大きな豆のさやをつけるモダマを観察できる自然スポットです。"
    }

];


// =====================================
// 観光スポットの公式サイト情報
// =====================================

const spotOfficialSites = {

    "大浜海浜公園":
        "https://ohama.marutani-amami.com/",

    "奄美海洋展示館":
        "https://ohama.marutani-amami.com/ocean-exhibition-hall",

    "奄美博物館":
        "https://www.city.amami.lg.jp/bunka/kyoiku/bunka/hakubutsukan/shokai.html",

    "おがみ山公園":
        "https://www.city.amami.lg.jp/kanko/kanko/kanko/guidemap/kanko/naze.html",

    "あやまる岬":
        "https://www.kagoshima-kankou.com/guide/10223",

    "土盛海岸":
        "https://www.kagoshima-kankou.com/guide/10224",

    "奄美パーク":
        "https://amamipark.com/",

    "田中一村記念美術館":
        "https://amamipark.com/isson/",

    "黒潮の森マングローブパーク":
        "https://www.mangrovepark.com/",

    "モダマ群生地":
        "https://www.city.amami.lg.jp/ssangyo/kanko/sumiyo.html"

};


// 観光スポットデータに公式サイトを追加

spots.forEach(function (spot) {

    spot.officialUrl =
        spotOfficialSites[spot.name] || "";

});


// =====================================
// 公式サイトへのリンクを作成
// =====================================

function getOfficialSiteLink(spot, text) {

    if (!spot.officialUrl) {
        return text;
    }

    return `

        <a href="${spot.officialUrl}"
           class="official-link"
           target="_blank"
           rel="noopener noreferrer">

            ${text}

        </a>

    `;

}


// =====================================
// ジャンル名の設定
// =====================================

const categoryNames = {

    nature: "自然・景勝地",
    beach: "海・ビーチ",
    indoor: "屋内施設",
    culture: "歴史・文化"

};


// =====================================
// 現在地からの直線距離を計算
// =====================================

function calculateDistance(lat1, lon1, lat2, lon2) {

    const earthRadius = 6371;

    const toRadians = value => value * Math.PI / 180;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return earthRadius * 2 *
        Math.asin(Math.sqrt(Math.min(1, a)));

}


function getSpotDistance(spot) {

    if (
        typeof userLocation === "undefined" ||
        !userLocation ||
        !Number.isFinite(spot.latitude) ||
        !Number.isFinite(spot.longitude)
    ) {
        return null;
    }

    return calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        spot.latitude,
        spot.longitude
    );

}


// =====================================
// 観光スポットの一覧表示・検索
// =====================================

function displaySpots() {

    const keyword =
        document.getElementById("search")
            .value.trim().toLowerCase();

    const category =
        document.getElementById("category").value;

    const area =
        document.getElementById("area-filter").value;

    const sort =
        document.getElementById("sort-filter").value;

    const weatherType =
        document.getElementById("weather-filter").value;

    const container =
        document.getElementById("spot-list");


    // 検索条件に合う観光スポットを抽出

    let filteredSpots = spots.filter(function (spot) {

        const text =
            spot.name + " " +
            spot.address + " " +
            spot.description + " " +
            spot.category.map(c => categoryNames[c]).join(" ");

        const matchKeyword =
            text.toLowerCase().includes(keyword);

        const matchCategory =
            category === "all" ||
            spot.category.includes(category);

        const matchArea =
            area === "all" || spot.area === area;

        const matchWeather =
            weatherType === "all" ||
            spot.type === weatherType;

        return matchKeyword &&
               matchCategory &&
               matchArea &&
               matchWeather;

    });


    // 現在地から近い順に並べ替え

    if (sort === "distance") {

        filteredSpots.sort(function (a, b) {

            const distanceA = getSpotDistance(a);
            const distanceB = getSpotDistance(b);

            return (distanceA ?? Infinity) -
                   (distanceB ?? Infinity);

        });

    }


    // 地図と検索結果を連動させる

    if (typeof updateMapMarkers === "function") {

        updateMapMarkers(filteredSpots);

    }

    // 検索結果の件数

    document.getElementById("spot-count").textContent =
        filteredSpots.length + "件の観光スポット";


    // 該当する観光地がない場合

    if (filteredSpots.length === 0) {

        container.innerHTML =
            '<p class="no-results">条件に一致する観光スポットがありません。</p>';

        return;

    }


    // カードの表示

    container.innerHTML = filteredSpots.map(function (spot) {

        const distance = getSpotDistance(spot);

        const distanceText =
            distance === null
                ? ""
                : `<p class="spot-distance">
                    現在地から約 ${distance.toFixed(1)} km（直線距離）
                   </p>`;

        const typeLabel =
            spot.type === "indoor"
                ? "☔ 屋内・雨天時の候補"
                : "☀️ 屋外観光";

        const typeClass =
            spot.type === "indoor"
                ? "indoor-tag"
                : "outdoor-tag";

        const mapUrl =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent("鹿児島県奄美市 " + spot.name);


        return `

            <article class="card spot-card">

                <div class="spot-image">

                    <span class="spot-placeholder">
                        ${spot.icon}
                    </span>

                </div>

                <div class="spot-tags">

                    <span class="area-tag">
                        ${spot.area}地区
                    </span>

                    <span class="${typeClass}">
                        ${typeLabel}
                    </span>

                </div>

                <h3>${getOfficialSiteLink(spot, spot.name)}</h3>

                <p class="spot-category">
                    ${spot.category.map(c => categoryNames[c]).join("・")}
                </p>

                <p>${spot.description}</p>

                <p class="spot-address">
                    📍 ${spot.address}
                </p>

                ${distanceText}

                
                <div class="spot-buttons">

                ${spot.officialUrl ? `

                <a href="${spot.officialUrl}"
                    class="button official-button"
                    target="_blank"
                    rel="noopener noreferrer">

                公式サイト・観光案内 ↗

                </a>

                ` : ""}

                <a href="${mapUrl}"
                class="button"
                target="_blank"
                rel="noopener noreferrer">

                地図で確認する

                </a>

                </div>

            </article>

        `;

    }).join("");

}


// =====================================
// 検索条件のリセット
// =====================================

function resetSpotFilters() {

    document.getElementById("search").value = "";
    document.getElementById("category").value = "all";
    document.getElementById("area-filter").value = "all";
    document.getElementById("weather-filter").value = "all";
    document.getElementById("sort-filter").value = "default";

    displaySpots();

}


// =====================================
// イベント設定
// =====================================

document.getElementById("search")
    .addEventListener("input", displaySpots);

document.getElementById("category")
    .addEventListener("change", displaySpots);

document.getElementById("area-filter")
    .addEventListener("change", displaySpots);

document.getElementById("weather-filter")
    .addEventListener("change", displaySpots);

document.getElementById("sort-filter")
    .addEventListener("change", displaySpots);

document.getElementById("reset-filter")
    .addEventListener("click", resetSpotFilters);


// ページを開いたときに一覧を表示

displaySpots();
