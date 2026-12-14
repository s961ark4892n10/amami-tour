
// =====================================
// 観光スポットの位置情報
// =====================================

const spotCoordinates = {

    "大浜海浜公園": [28.403822, 129.454961],

    "奄美海洋展示館": [28.402233, 129.454687],

    "奄美博物館": [28.398925, 129.495067],

    "おがみ山公園": [28.373900, 129.493970],

    "あやまる岬": [28.473800, 129.717220],

    "土盛海岸": [28.462600, 129.719800],

    "奄美パーク": [28.417786, 129.694266],

    "田中一村記念美術館": [28.418120, 129.694110],

    "黒潮の森マングローブパーク":
        [28.259671, 129.408730]

};


// 観光スポットデータに座標を追加

spots.forEach(function (spot) {

    const coordinates = spotCoordinates[spot.name];

    if (coordinates) {

        spot.latitude = coordinates[0];
        spot.longitude = coordinates[1];

    }

});


// =====================================
// 地図の変数
// =====================================

let tourismMap = null;

let spotMarkerLayer = null;

let currentLocationMarker = null;


// =====================================
// 地図の初期設定
// =====================================

function initializeTourismMap() {

    const status = document.getElementById("map-status");

    if (typeof L === "undefined") {

        status.textContent =
            "地図を読み込めませんでした。通信環境をご確認ください。";

        return;

    }

    tourismMap = L.map("tourism-map", {

        scrollWheelZoom: false

    }).setView([28.37, 129.56], 11);


    // OpenStreetMapの地図を表示

    const tileLayer = L.tileLayer(

        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

        {
            maxZoom: 19,

            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">' +
                'OpenStreetMap</a> contributors'
        }

    ).addTo(tourismMap);


    tileLayer.on("tileerror", function () {

        status.textContent =
            "一部の地図画像を読み込めませんでした。";

    });


    // 観光地マーカーのグループ

    spotMarkerLayer = L.layerGroup().addTo(tourismMap);

    updateMapMarkers(spots);

    fitTourismMap(spots);

}


// =====================================
// マーカーの表示
// =====================================

function updateMapMarkers(targetSpots) {

    if (!tourismMap || !spotMarkerLayer) {
        return;
    }

    spotMarkerLayer.clearLayers();

    let markerCount = 0;

    targetSpots.forEach(function (spot) {

        if (
            !Number.isFinite(spot.latitude) ||
            !Number.isFinite(spot.longitude)
        ) {
            return;
        }

        const color =
            spot.type === "indoor"
                ? "#2563eb"
                : "#16a34a";

        const distance = getSpotDistance(spot);

        const distanceText =
            distance === null
                ? ""
                : `<p>現在地から約 ${distance.toFixed(1)} km
                   （直線距離）</p>`;

        const mapUrl =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent("鹿児島県奄美市 " + spot.name);


        const marker = L.circleMarker(

            [spot.latitude, spot.longitude],

            {
                radius: 9,
                color: "#ffffff",
                weight: 2,
                fillColor: color,
                fillOpacity: 1
            }

        );


        marker.bindPopup(`

            <div class="map-popup">

                <h3>
                    ${spot.icon}
                    ${getOfficialSiteLink(spot, spot.name)}
                </h3>

                <p>${spot.area}地区</p>

                <p>${spot.description}</p>

                <p>📍 ${spot.address}</p>

                ${distanceText}

                <p>
                    ${getOfficialSiteLink(spot, "公式サイト・観光案内 ↗")}
                </p>

                <a href="${mapUrl}"
                   target="_blank"
                   rel="noopener noreferrer">

                    Googleマップで確認する

                </a>

            </div>

        `);


        marker.addTo(spotMarkerLayer);

        markerCount++;

    });


    document.getElementById("map-status").textContent =
        markerCount + "件の観光スポットを地図に表示しています。" +
        (markerCount < targetSpots.length
            ? "（位置情報未登録の施設を除く）"
            : "");

}


// =====================================
// 観光地全体が見えるように調整
// =====================================

function fitTourismMap(targetSpots) {

    if (!tourismMap) {
        return;
    }

    const positions = targetSpots

        .filter(spot =>
            Number.isFinite(spot.latitude) &&
            Number.isFinite(spot.longitude)
        )

        .map(spot => [
            spot.latitude,
            spot.longitude
        ]);


    if (positions.length === 0) {
        return;
    }

    tourismMap.fitBounds(positions, {

        padding: [35, 35],

        maxZoom: 15

    });

}


// =====================================
// 現在地マーカーの表示
// =====================================

function updateCurrentLocationMap() {

    if (!userLocation) {
        return;
    }

    // 距離順の並べ替えを有効にする

    const distanceOption = document.querySelector(
        '#sort-filter option[value="distance"]'
    );

    if (distanceOption) {
        distanceOption.disabled = false;
    }


    if (tourismMap) {

        if (currentLocationMarker) {

            tourismMap.removeLayer(currentLocationMarker);

        }

        currentLocationMarker = L.circleMarker(

            [
                userLocation.latitude,
                userLocation.longitude
            ],

            {
                radius: 11,
                color: "#ffffff",
                weight: 3,
                fillColor: "#dc2626",
                fillOpacity: 1
            }

        ).addTo(tourismMap);


        currentLocationMarker.bindPopup(
            "<strong>現在地</strong><p>取得した位置情報です。</p>"
        );

    }


    // 距離情報を観光スポット一覧に反映

    displaySpots();

}


// =====================================
// 地図を現在地へ移動
// =====================================

function moveMapToCurrentLocation() {

    if (!userLocation) {

        document.getElementById("map-status").textContent =
            "先に現在地取得ボタンを押してください。";

        return;

    }

    if (!tourismMap) {
        return;
    }

    tourismMap.setView(

        [
            userLocation.latitude,
            userLocation.longitude
        ],

        14

    );

    if (currentLocationMarker) {
        currentLocationMarker.openPopup();
    }

}


// =====================================
// ボタンの設定
// =====================================

document.getElementById("show-all-map")
    .addEventListener("click", function () {

        if (!tourismMap) {
            return;
        }

        resetSpotFilters();

        fitTourismMap(spots);

    });


document.getElementById("show-current-map")
    .addEventListener("click", moveMapToCurrentLocation);


// =====================================
// 初期表示
// =====================================

initializeTourismMap();

displaySpots();

if (userLocation) {

    updateCurrentLocationMap();

}
