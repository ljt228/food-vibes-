const places = getStoredPlaces();
const params = new URLSearchParams(window.location.search);
const placeId = Number(params.get("id"));
const place = places.find((item) => item.id === placeId);
const detailRoot = document.querySelector("#place-detail");

const renderNotFound = () => {
  document.title = "地点不存在 - FoodVibe";
  detailRoot.innerHTML = `
    <section class="section">
      <div class="empty">
        <h1>没有找到这个地点</h1>
        <p>这个地点可能还没上架，或者链接参数不正确。</p>
        <a class="button primary" href="./index.html#places">返回地点库</a>
      </div>
    </section>
  `;
};

const renderPlace = () => {
  document.title = `${place.name} - FoodVibe 地点详情`;
  const sameCityPlaces = places
    .filter((item) => item.id !== place.id && item.status === "published" && item.city === place.city)
    .sort((left, right) => scorePlace(right) - scorePlace(left))
    .slice(0, 3);

  detailRoot.innerHTML = `
    <section class="detail-page-hero ${place.type}">
      <div class="detail-page-inner">
        <a class="back-link" href="./index.html#places">← 返回地点库</a>
        <div class="detail-page-title">
          <span>${place.emoji}</span>
          <div>
            <p>${place.city} · ${typeLabel(place.type)} · ${statusLabel(place.status)}</p>
            <h1>${place.name}</h1>
          </div>
        </div>
        <div class="detail-grid detail-page-grid">
          <span>预算<strong>${place.price}</strong></span>
          <span>推荐分<strong>${scorePlace(place)}</strong></span>
          <span>热度<strong>${place.heat}</strong></span>
          <span>避雷风险<strong>${place.risk}</strong></span>
        </div>
      </div>
    </section>

    <section class="section detail-layout">
      <article class="detail-main-card">
        <h2>推荐理由</h2>
        <p>${place.description}</p>
        <h2>避雷提醒</h2>
        <p>${place.avoid}</p>
        <h2>地址/区域</h2>
        <p>${place.address}</p>
        <h2>来源线索</h2>
        <p>${place.source}</p>
        ${
          place.sourceUrl
            ? `<a class="button secondary" href="${place.sourceUrl}" target="_blank" rel="noreferrer">打开来源链接</a>`
            : `<p class="source">暂无外部来源链接，后续后台可补充。</p>`
        }
      </article>

      <aside class="detail-side-card">
        <h2>标签</h2>
        <div class="tag-list">
          ${place.tags.map((tag) => `<span class="tag"># ${tag}</span>`).join("")}
        </div>
        <h2>同城推荐</h2>
        ${
          sameCityPlaces.length
            ? sameCityPlaces
                .map(
                  (item) => `
                    <a class="related-place" href="./place.html?id=${item.id}">
                      <span>${item.emoji}</span>
                      <strong>${item.name}</strong>
                      <small>${item.price} · 推荐分 ${scorePlace(item)}</small>
                    </a>
                  `,
                )
                .join("")
            : `<p class="source">暂时没有更多同城地点。</p>`
        }
      </aside>
    </section>
  `;
};

if (place) {
  renderPlace();
} else {
  renderNotFound();
}
