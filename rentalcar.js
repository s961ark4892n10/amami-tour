
// =====================================
// レンタカー店舗データ
// =====================================

const rentalCars = [

    {
        name: "奄美レンタカー 名瀬店",
        area: "名瀬",
        address: "鹿児島県奄美市名瀬入舟町4-8",
        phone: "0997-54-1421",
        hours: "8:00 ～ 18:00",
        officialUrl:
            "https://www.amami-rentacar.co.jp/pages/shop",
        description:
            "名瀬市街地にあるレンタカー店舗です。"
    },

    {
        name: "トヨタレンタカー 名瀬港店",
        area: "名瀬",
        address: "鹿児島県奄美市名瀬矢之脇町27番3号",
        phone: "0997-54-0100",
        hours: "8:00 ～ 20:00",
        officialUrl:
            "https://rent.toyota.co.jp/sp/shop/detail.aspx?eCode=011&rCode=68701",
        description:
            "名瀬港周辺にあるレンタカー店舗です。"
    },

    {
        name: "奄美レンタカー 空港前店",
        area: "笠利",
        address: "鹿児島県奄美市笠利町万屋2231-8",
        phone: "0997-55-2633",
        hours: "8:00 ～ 18:00",
        officialUrl:
            "https://www.amami-rentacar.co.jp/pages/shop",
        description:
            "奄美空港の近くにあるレンタカー店舗です。"
    },

    {
        name: "トヨタレンタカー 奄美空港店",
        area: "笠利",
        address: "鹿児島県奄美市笠利町和野字大工田473",
        phone: "0997-63-0100",
        hours: "8:00 ～ 19:00",
        officialUrl:
            "https://rent.toyota.co.jp/shop/?muni=46222",
        description:
            "奄美空港からの観光に利用できる店舗です。"
    }

];


// =====================================
// レンタカー店舗の追加
// =====================================

rentalCars.push(

    {
        name: "オリックスレンタカー 奄美空港前店",
        area: "笠利",
        address: "鹿児島県奄美市笠利町大字万屋字大久田2176",
        phone: "0997-63-1201",
        hours: "8:00 ～ 19:00",
        officialUrl:
            "https://car.orix.co.jp/shops/?shops_pk=773",
        description:
            "奄美空港から車で約1分の店舗です。無料送迎サービスがあります。"
    },

    {
        name: "ニッポンレンタカー 奄美空港営業所",
        area: "笠利",
        address: "鹿児島県奄美市笠利町万屋字ケシ2221番4",
        phone: "050-1712-2392",
        hours: "8:00 ～ 18:00",
        officialUrl:
            "https://www.nipponrentacar.co.jp/shop/area/kagoshima/amamioshima.html",
        description:
            "奄美空港周辺のレンタカー営業所です。空港からの送迎サービスがあります。"
    }

);



// =====================================
// Googleマップへのリンク
// =====================================

function getRentalMapUrl(shop) {

    return "https://www.google.com/maps/search/?api=1&query=" +

        encodeURIComponent(
            shop.name + " " + shop.address
        );

}


// =====================================
// レンタカー一覧の表示
// =====================================

function displayRentalCars() {

    const keyword =
        document.getElementById("rental-search")
        .value.trim().toLowerCase();

    const area =
        document.getElementById("rental-area").value;


    const filtered = rentalCars.filter(function (shop) {

        const text =

            shop.name + " " +

            shop.address + " " +

            shop.area + " " +

            shop.description;

        const keywordMatch =
            text.toLowerCase().includes(keyword);

        const areaMatch =
            area === "all" || shop.area === area;

        return keywordMatch && areaMatch;

    });


    document.getElementById("rental-count").textContent =

        filtered.length + "件のレンタカー店舗が見つかりました。";


    const list =
        document.getElementById("rental-list");


    if (filtered.length === 0) {

        list.innerHTML = `

            <p class="no-results">

                条件に一致する登録店舗がありません。

            </p>

        `;

        return;

    }


    list.innerHTML = filtered.map(function (shop) {

        const phoneNumber =
            shop.phone.replace(/[^0-9]/g, "");


        return `

            <article class="card spot-card">

                <div class="rental-card-icon">
                    🚗
                </div>


                <div class="spot-tags">

                    <span class="area-tag">
                        ${shop.area}地区
                    </span>

                </div>


                <h3>

                    <a href="${shop.officialUrl}"
                       class="official-link"
                       target="_blank"
                       rel="noopener noreferrer">

                        ${shop.name}

                    </a>

                </h3>


                <p>${shop.description}</p>


                <div class="rental-details">

                    <p>
                        📍 ${shop.address}
                    </p>

                    <p>
                        🕒 営業時間：${shop.hours}
                    </p>

                    <p>
                        ☎ 電話番号：

                        <a href="tel:${phoneNumber}"
                           class="rental-phone">

                            ${shop.phone}

                        </a>

                    </p>

                </div>


                <div class="spot-buttons">

                    <a href="${shop.officialUrl}"
                       class="button official-button"
                       target="_blank"
                       rel="noopener noreferrer">

                        公式サイト・予約案内 ↗

                    </a>


                    <a href="${getRentalMapUrl(shop)}"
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

function resetRentalFilters() {

    document.getElementById("rental-search").value = "";

    document.getElementById("rental-area").value = "all";

    displayRentalCars();

}


// =====================================
// イベント設定
// =====================================

document.getElementById("rental-search")
    .addEventListener("input", displayRentalCars);

document.getElementById("rental-area")
    .addEventListener("change", displayRentalCars);

document.getElementById("rental-reset")
    .addEventListener("click", resetRentalFilters);


// =====================================
// 初期表示
// =====================================

displayRentalCars();
