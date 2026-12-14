
// =====================================
// バス会社公式サイト
// =====================================

const busOfficialUrl = "https://shimabus.co.jp/";

const busTimetableUrl =
    "https://shimabus.co.jp/rosen/suburban-line-new/";


// =====================================
// バス停データ
// 座標は周辺の概略位置
// =====================================

const busStops = [

    {
        name: "奄美空港",
        area: "笠利",
        route: "空港線",
        latitude: 28.4306,
        longitude: 129.7125,
        description:
            "奄美空港から名瀬市街地方面へ移動する際に利用できます。"
    },

    {
        name: "奄美パーク入口",
        area: "笠利",
        route: "空港線",
        latitude: 28.418,
        longitude: 129.692,
        description:
            "奄美パーク方面へのアクセスに利用できる停留所です。"
    },

    {
        name: "名瀬郵便局前",
        area: "名瀬",
        route: "空港線",
        latitude: 28.377,
        longitude: 129.494,
        description:
            "名瀬市街地と奄美空港を結ぶ路線の停留所です。"
    },

    {
        name: "しまバス本社前",
        area: "名瀬",
        route: "古仁屋線・住用線",
        latitude: null,
        longitude: null,
        description:
            "住用方面などへの移動に利用できる停留所です。"
    },

    {
        name: "県立大島病院前",
        area: "名瀬",
        route: "古仁屋線・住用線",
        latitude: null,
        longitude: null,
        description:
            "名瀬地区の停留所です。"
    },

    {
        name: "マングローブパーク",
        area: "住用",
        route: "古仁屋線",
        latitude: 28.259671,
        longitude: 129.408730,
        description:
            "黒潮の森マングローブパークへの観光に利用できます。"
    },

    {
        name: "奄美市住用総合支所前",
        area: "住用",
        route: "古仁屋線・住用線",
        latitude: null,
        longitude: null,
        description:
            "住用地区の停留所です。"
    }

];


// =====================================
// 変数
// =====================================

let transportLocation = null;

let busMap = null;

let busMarkerLayer = null;

let transportLocationMarker = null;


// =====================================
// 距離計算
// =====================================

function calculateTransportDistance(stop) {

    if (
        !transportLocation ||
        !Number.isFinite(stop.latitude) ||
        !Number.isFinite(stop.longitude)
    ) {
        return null;
    }

    const R = 6371;

    const rad = value => value * Math.PI / 180;

    const lat1 = transportLocation.latitude;
    const lon1 = transportLocation.longitude;

    const lat2 = stop.latitude;
    const lon2 = stop.longitude;

    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);

    const a =

        Math.sin(dLat / 2) ** 2 +

        Math.cos(rad(lat1)) *

        Math.cos(rad(lat2)) *

        Math.sin(dLon / 2) ** 2;

    return R * 2 * Math.asin(Math.sqrt(Math.min(1, a)));

}


// =====================================
// Googleマップへのリンク
// =====================================

function getBusMapUrl(stop) {

    return "https://www.google.com/maps/search/?api=1&query=" +

        encodeURIComponent(
            "鹿児島県奄美市 " + stop.name + " バス停"
        );

}


// =====================================
// バス停一覧の表示
// =====================================

function displayBusStops() {

    const keyword =
        document.getElementById("bus-search")
        .value.trim().toLowerCase();

    const area =
        document.getElementById("bus-area").value;

    const sort =
        document.getElementById("bus-sort").value;


    const filtered = busStops.filter(function (stop) {

        const text =

            stop.name + " " +

            stop.area + " " +

            stop.route + " " +

            stop.description;

        const keywordMatch =
            text.toLowerCase().includes(keyword);

        const areaMatch =
            area === "all" || stop.area === area;

        return keywordMatch && areaMatch;

    });


    if (sort === "distance") {

        // 距離順に並べ替える

        filtered.sort((a, b) =>

            (calculateTransportDistance(a) ?? Infinity) -

            (calculateTransportDistance(b) ?? Infinity)

        );

    }


    document.getElementById("bus-count").textContent =

        filtered.length + "件のバス停が見つかりました。";


    const list = document.getElementById("bus-list");


    if (filtered.length === 0) {

        list.innerHTML =

            '<p class="no-results">' +

            '条件に一致するバス停がありません。' +

            '</p>';

    } else {

        list.innerHTML = filtered.map(function (stop) {

            const distance =
                calculateTransportDistance(stop);

            const distanceText = distance === null

                ? "距離情報なし"

                : `現在地から約 ${distance.toFixed(1)} km（直線距離）`;


            return `

                <article class="card spot-card">

                    <div class="transport-card-icon">
                        🚌
                    </div>

                    <div class="spot-tags">

                        <span class="area-tag">
                            ${stop.area}地区
                        </span>

                    </div>

                    <h3>${stop.name}</h3>

                    <p class="transport-route">
                        ${stop.route}
                    </p>

                    <p>${stop.description}</p>

                    <p class="spot-distance">
                        ${distanceText}
                    </p>

                    <div class="spot-buttons">

                        <a href="${busTimetableUrl}"
                           class="button official-button"
                           target="_blank"
                           rel="noopener noreferrer">

                            公式時刻表・路線図 ↗

                        </a>

                        <a href="${getBusMapUrl(stop)}"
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

    updateBusMarkers(filtered);

}


// =====================================
// バス停マップの初期設定
// =====================================

function initializeBusMap() {

    if (typeof L === "undefined") {

        document.getElementById("bus-map-status").textContent =

            "地図を読み込めませんでした。";

        return;

    }

    busMap = L.map("bus-map", {

        scrollWheelZoom: false

    }).setView([28.37, 129.56], 11);


    L.tileLayer(

        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

        {
            maxZoom: 19,

            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">' +
                'OpenStreetMap</a> contributors'
        }

    ).addTo(busMap);


    busMarkerLayer = L.layerGroup().addTo(busMap);

}


// =====================================
// バス停マーカーの表示
// =====================================

function updateBusMarkers(stops) {

    if (!busMap || !busMarkerLayer) {
        return;
    }

    busMarkerLayer.clearLayers();

    let count = 0;


    stops.forEach(function (stop) {

        if (
            !Number.isFinite(stop.latitude) ||
            !Number.isFinite(stop.longitude)
        ) {
            return;
        }


        const marker = L.circleMarker(

            [stop.latitude, stop.longitude],

            {
                radius: 10,
                color: "#ffffff",
                weight: 2,
                fillColor: "#2563eb",
                fillOpacity: 1
            }

        );


        marker.bindPopup(`

            <div class="map-popup">

                <h3>🚌 ${stop.name}</h3>

                <p>${stop.area}地区</p>

                <p>${stop.route}</p>

                <p>${stop.description}</p>

                <p>位置は目安です。</p>

                <p>

                    <a href="${busTimetableUrl}"
                       target="_blank"
                       rel="noopener noreferrer">

                        公式時刻表

                    </a>

                </p>

                <a href="${getBusMapUrl(stop)}"
                   target="_blank"
                   rel="noopener noreferrer">

                    Googleマップで確認する

                </a>

            </div>

        `);

        marker.addTo(busMarkerLayer);

        count++;

    });


    document.getElementById("bus-map-status").textContent =

        count + "件のバス停を地図に表示しています。" +

        (count < stops.length

            ? "（座標未登録の停留所を除く）"

            : "");

}


// =====================================
// バス停全体を表示
// =====================================

function fitBusMap() {

    if (!busMap) {
        return;
    }

    const positions = busStops

        .filter(stop =>

            Number.isFinite(stop.latitude) &&

            Number.isFinite(stop.longitude)

        )

        .map(stop => [

            stop.latitude,

            stop.longitude

        ]);


    if (positions.length > 0) {

        busMap.fitBounds(positions, {

            padding: [35, 35],

            maxZoom: 15

        });

    }

}


// =====================================
// 検索条件のリセット
// =====================================

function resetBusFilters() {

    document.getElementById("bus-search").value = "";

    document.getElementById("bus-area").value = "all";

    document.getElementById("bus-sort").value = "default";

    displayBusStops();

}


// =====================================
// 現在地取得
// =====================================

function getTransportLocation() {

    const result = document.getElementById(
        "transport-location-result"
    );

    if (!navigator.geolocation) {

        result.textContent =
            "位置情報取得に対応していません。";

        return;

    }

    result.textContent = "現在地を取得しています...";


    navigator.geolocation.getCurrentPosition(

        function (position) {

            transportLocation = {

                latitude: position.coords.latitude,

                longitude: position.coords.longitude

            };

            

            result.textContent =
                "現在地を取得しました。距離順で検索できます。";


            document.querySelector(

                '#bus-sort option[value="distance"]'

            ).disabled = false;


            if (busMap) {

                if (transportLocationMarker) {

                    busMap.removeLayer(
                        transportLocationMarker
                    );

                }


                transportLocationMarker = L.circleMarker(

                    [

                        transportLocation.latitude,

                        transportLocation.longitude

                    ],

                    {
                        radius: 11,
                        color: "#ffffff",
                        weight: 3,
                        fillColor: "#dc2626",
                        fillOpacity: 1
                    }

                ).addTo(busMap);


                transportLocationMarker.bindPopup("現在地");

            }

            displayBusStops();

        },

        function () {

            result.textContent =
                "現在地を取得できませんでした。位置情報の許可をご確認ください。";

        },

        {
            timeout: 10000,
            enableHighAccuracy: false
        }

    );

}



// =====================================
// 簡易時刻表・路線案内
// =====================================

function displayTimetable() {

    const route =
        document.getElementById("route-select").value;

    const result =
        document.getElementById("timetable-result");

    const routes = {

        airport: {

            title: "奄美空港 → 名瀬郵便局前",

            description:
                "奄美空港から名瀬市街地へ向かう路線です。所要時間は約55分です。",

            departure: "奄美空港発",

            arrival: "名瀬郵便局前着",

            times: [
                ["9:20", "10:14", "毎日"],
                ["10:50", "11:44", "毎日"],
                ["12:20", "13:14", "毎日"],
                ["14:20", "15:14", "毎日"],
                ["16:50", "17:44", "毎日"],
                ["18:47", "19:39", "毎日"]
            ],

            url:
                "https://shimabus.co.jp/wp-content/uploads/2026/09/20261001_kuko_koshuku.pdf"

        },

        
        sumiyo: {

            title: "名瀬市街地 → 住用方面",

            description:
                "入舟町からマングローブパークへ向かうバスです。所要時間は約42分です。",

            departure: "入舟町発",

            arrival: "マングローブパーク着",

            times: [
            ["7:52", "8:34", "毎日"],
            ["10:47", "11:29", "毎日"],
            ["12:17", "12:59", "毎日"],
            ["13:47", "14:29", "毎日"],
            ["15:17", "15:59", "毎日"],
            ["16:47", "17:29", "毎日"]
            ],

            url:
                "https://shimabus.co.jp/wp-content/uploads/2026/09/20261001_koniya_sumiyo.pdf"

        },

        koniya: {

            title: "名瀬市街地 → 古仁屋方面",

            description:
                "入舟町から住用地区を経由し、せとうち海の駅へ向かうバスです。所要時間は約1時間22分です。",

            departure: "入舟町発",

            arrival: "せとうち海の駅着",

            times: [
            ["7:52", "9:14", "毎日"],
            ["10:47", "12:09", "毎日"],
            ["12:17", "13:39", "毎日"],
            ["13:47", "15:09", "毎日"],
            ["15:17", "16:39", "毎日"],
            ["16:47", "18:09", "毎日"]
            ],

            url:
                "https://shimabus.co.jp/wp-content/uploads/2026/09/20261001_koniya_sumiyo.pdf"

        }


    };


    const data = routes[route];


    if (!data) {

        result.textContent =
            "路線情報がありません。";

        return;

    }


    let timetableHTML = "";


    if (data.times.length > 0) {

        timetableHTML = `

            <div class="timetable-scroll">

                <table class="transport-table">

                    <thead>

                        <tr>

                            <th>${data.departure}</th>

                            <th>${data.arrival}</th>

                            <th>運行日</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${data.times.map(time => `

                            <tr>

                                <td>${time[0]}</td>

                                <td>${time[1]}</td>

                                <td>${time[2]}</td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <p class="note">

                出典：しまバス
                2026年10月1日改正時刻表（一部抜粋）

            </p>

        `;

    } else {

        timetableHTML = `

            <p>

                発車時刻・到着時刻・運行日については、
                公式時刻表をご確認ください。

            </p>

        `;

    }


    result.innerHTML = `

        <h3>${data.title}</h3>

        <p>${data.description}</p>

        ${timetableHTML}

        <div class="transport-links">

            <a href="${data.url}"
               class="button official-button"
               target="_blank"
               rel="noopener noreferrer">

                公式時刻表を確認する ↗

            </a>

            <a href="${busTimetableUrl}"
               class="button"
               target="_blank"
               rel="noopener noreferrer">

                全路線・反対方向の時刻表 ↗

            </a>

        </div>

        <p class="note">

            ※ 天候や交通状況によって、
            遅延・運休が発生する場合があります。

        </p>

    `;

}



// =====================================
// イベント設定
// =====================================

document.getElementById("bus-search")
    .addEventListener("input", displayBusStops);

document.getElementById("bus-area")
    .addEventListener("change", displayBusStops);

document.getElementById("bus-sort")
    .addEventListener("change", displayBusStops);

document.getElementById("bus-reset")
    .addEventListener("click", resetBusFilters);

document.getElementById("transport-location-button")
    .addEventListener("click", getTransportLocation);

document.getElementById("route-select")
    .addEventListener("change", displayTimetable);


document.getElementById("show-all-bus")
    .addEventListener("click", function () {

        resetBusFilters();

        fitBusMap();

    });


document.getElementById("show-bus-location")
    .addEventListener("click", function () {

        if (!transportLocation) {

            document.getElementById("bus-map-status")
                .textContent = "先に現在地を取得してください。";

            return;

        }

        if (!busMap) {
            return;
        }

        busMap.setView(

            [

                transportLocation.latitude,

                transportLocation.longitude

            ],

            14

        );

        if (transportLocationMarker) {

            transportLocationMarker.openPopup();

        }

    });


// =====================================
// 初期表示
// =====================================

initializeBusMap();

displayBusStops();

fitBusMap();

displayTimetable();
