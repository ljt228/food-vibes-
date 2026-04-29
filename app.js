let places = getStoredPlaces();

const state = {
  city: "all",
  type: "all",
  query: "",
};

const publishedPlaces = () => places.filter((place) => place.status === "published");
const sortedPlaces = (items = publishedPlaces()) =>
  [...items].sort((left, right) => scorePlace(right) - scorePlace(left));

const escapeAttribute = (value = "") => String(value).replaceAll('"', "&quot;");

const createPlaceCard = (place, featured = false) => `
  <article class="${featured ? "daily-card" : "place-card"}">
    <button class="card-button" type="button" data-detail-id="${place.id}">
      <div class="card-cover ${place.type}">
        <div class="card-emoji">${place.emoji}</div>
        ${place.featured ? `<span class="cover-pill">今日推荐</span>` : ""}
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <div>
            <h3>${place.name}</h3>
            <p class="meta">${place.city} · ${place.price}</p>
          </div>
          <span class="type-badge">${typeLabel(place.type)}</span>
        </div>
        <p class="card-description">${place.description}</p>
        <div class="tag-list">
          ${place.tags.map((tag) => `<span class="tag"># ${tag}</span>`).join("")}
        </div>
        <p class="source">${place.source}</p>
        <div class="score-row">
          <span class="score-label">推荐分<strong>${scorePlace(place)}</strong></span>
          <span class="score-label">热度<strong>${place.heat}</strong></span>
          <span class="score-label">避雷风险<strong>${place.risk}</strong></span>
        </div>
      </div>
    </button>
  </article>
`;

const renderHeroList = () => {
  const heroList = document.querySelector("#hero-list");
  heroList.innerHTML = sortedPlaces()
    .slice(0, 5)
    .map(
      (place) => `
        <button class="mini-place" type="button" data-detail-id="${place.id}">
          <div class="mini-emoji">${place.emoji}</div>
          <div>
            <strong>${place.name}</strong>
            <span>${place.city} · ${typeLabel(place.type)} · ${place.price}</span>
          </div>
          <span class="score-pill">${scorePlace(place)}</span>
        </button>
      `,
    )
    .join("");
};

const renderDaily = () => {
  const dailyPlaces = sortedPlaces().filter((place) => place.featured).slice(0, 3);
  document.querySelector("#daily-grid").innerHTML = dailyPlaces.length
    ? dailyPlaces.map((place) => createPlaceCard(place, true)).join("")
    : `<div class="empty">暂无今日推荐，可在后台设置推荐。</div>`;
};

const renderCityOptions = () => {
  const cityFilter = document.querySelector("#city-filter");
  const selectedCity = cityFilter.value;
  const cities = [...new Set(publishedPlaces().map((place) => place.city))].sort((a, b) => a.localeCompare(b, "zh-CN"));
  cityFilter.innerHTML = `<option value="all">全国</option>${cities
    .map((city) => `<option value="${city}">${city}</option>`)
    .join("")}`;
  cityFilter.value = cities.includes(selectedCity) ? selectedCity : "all";
  state.city = cityFilter.value;
};

const filterPlaces = () =>
  sortedPlaces().filter((place) => {
    const matchesCity = state.city === "all" || place.city === state.city;
    const matchesType = state.type === "all" || place.type === state.type;
    const searchable = `${place.name} ${place.city} ${place.description} ${place.address} ${place.tags.join(" ")}`.toLowerCase();
    const matchesQuery = !state.query || searchable.includes(state.query.toLowerCase());
    return matchesCity && matchesType && matchesQuery;
  });

const renderPlaces = () => {
  const grid = document.querySelector("#places-grid");
  const results = filterPlaces();
  grid.innerHTML = results.length
    ? results.map((place) => createPlaceCard(place)).join("")
    : `<div class="empty">暂时没有匹配地点。可以换个筛选条件，或先提交一个推荐。</div>`;
};

const renderAdmin = () => {
  const adminGrid = document.querySelector("#admin-grid");
  adminGrid.innerHTML = places
    .map(
      (place) => `
        <article class="admin-item">
          <div>
            <strong>${place.emoji} ${place.name}</strong>
            <p>${place.city} · ${typeLabel(place.type)} · ${place.price}</p>
          </div>
          <div class="admin-meta">
            <span>${statusLabel(place.status)}</span>
            <span>推荐分 ${scorePlace(place)}</span>
          </div>
          <div class="admin-actions">
            <button type="button" data-action="edit" data-id="${place.id}">编辑</button>
            <button type="button" data-action="toggle-status" data-id="${place.id}">
              ${place.status === "published" ? "下架" : "上架"}
            </button>
            <button type="button" data-action="toggle-featured" data-id="${place.id}">
              ${place.featured ? "取消推荐" : "设为推荐"}
            </button>
            <button type="button" data-detail-id="${place.id}">弹窗</button>
            <a href="./place.html?id=${place.id}">详情页</a>
          </div>
        </article>
      `,
    )
    .join("");
};

const renderAll = () => {
  renderCityOptions();
  renderHeroList();
  renderDaily();
  renderPlaces();
  renderAdmin();
};

const persistAndRender = () => {
  savePlaces(places);
  renderAll();
};

const openDetail = (id) => {
  const place = places.find((item) => item.id === Number(id));
  if (!place) return;

  const dialog = document.querySelector("#place-dialog");
  const content = document.querySelector("#dialog-content");
  content.innerHTML = `
    <div class="dialog-hero ${place.type}">
      <span>${place.emoji}</span>
      <div>
        <p>${place.city} · ${typeLabel(place.type)} · ${statusLabel(place.status)}</p>
        <h2>${place.name}</h2>
      </div>
    </div>
    <div class="dialog-body">
      <div class="detail-grid">
        <span>预算<strong>${place.price}</strong></span>
        <span>推荐分<strong>${scorePlace(place)}</strong></span>
        <span>热度<strong>${place.heat}</strong></span>
        <span>避雷风险<strong>${place.risk}</strong></span>
      </div>
      <h3>推荐理由</h3>
      <p>${place.description}</p>
      <h3>避雷提醒</h3>
      <p>${place.avoid}</p>
      <h3>地址/区域</h3>
      <p>${place.address}</p>
      <h3>来源线索</h3>
      <p>${place.source}</p>
      ${
        place.sourceUrl
          ? `<a class="button secondary" href="${place.sourceUrl}" target="_blank" rel="noreferrer">打开来源链接</a>`
          : `<p class="source">暂无外部来源链接，后续后台可补充。</p>`
      }
      <a class="button primary detail-link-button" href="./place.html?id=${place.id}">打开独立详情页</a>
    </div>
  `;
  dialog.showModal();
};

const openEdit = (id) => {
  const place = places.find((item) => item.id === Number(id));
  if (!place) return;

  const dialog = document.querySelector("#edit-dialog");
  const form = document.querySelector("#edit-form");
  form.innerHTML = `
    <div class="edit-header">
      <p class="eyebrow">Edit Place</p>
      <h2>编辑地点</h2>
    </div>
    <input type="hidden" name="id" value="${place.id}" />
    <label>地点名称<input name="name" required value="${escapeAttribute(place.name)}" /></label>
    <label>城市<input name="city" required value="${escapeAttribute(place.city)}" /></label>
    <label>类型
      <select name="type" required>
        <option value="food" ${place.type === "food" ? "selected" : ""}>美食餐馆</option>
        <option value="travel" ${place.type === "travel" ? "selected" : ""}>旅游景点</option>
      </select>
    </label>
    <label>状态
      <select name="status" required>
        <option value="draft" ${place.status === "draft" ? "selected" : ""}>待审核</option>
        <option value="published" ${place.status === "published" ? "selected" : ""}>已上架</option>
      </select>
    </label>
    <label>Emoji<input name="emoji" required value="${escapeAttribute(place.emoji)}" /></label>
    <label>预算/人均<input name="price" required value="${escapeAttribute(place.price)}" /></label>
    <label>地址/区域<input name="address" value="${escapeAttribute(place.address)}" /></label>
    <label>来源说明<input name="source" value="${escapeAttribute(place.source)}" /></label>
    <label>来源链接<input name="sourceUrl" value="${escapeAttribute(place.sourceUrl)}" /></label>
    <label>推荐理由<textarea name="description" required>${place.description}</textarea></label>
    <label>避雷提醒<textarea name="avoid" required>${place.avoid}</textarea></label>
    <label>标签，使用中文逗号或英文逗号分隔<input name="tags" value="${escapeAttribute(place.tags.join("，"))}" /></label>
    <div class="edit-score-grid">
      <label>热度<input name="heat" type="number" min="0" max="100" value="${place.heat}" /></label>
      <label>性价比<input name="value" type="number" min="0" max="100" value="${place.value}" /></label>
      <label>风险<input name="risk" type="number" min="0" max="100" value="${place.risk}" /></label>
      <label>新鲜度<input name="freshness" type="number" min="0" max="100" value="${place.freshness}" /></label>
    </div>
    <label class="checkbox-label">
      <input name="featured" type="checkbox" ${place.featured ? "checked" : ""} />
      设为今日推荐
    </label>
    <div class="edit-actions">
      <button class="button primary" type="submit">保存修改</button>
      <button class="button secondary" type="button" data-action="delete-place" data-id="${place.id}">删除地点</button>
    </div>
  `;
  dialog.showModal();
};

const bindFilters = () => {
  document.querySelector("#city-filter").addEventListener("change", (event) => {
    state.city = event.target.value;
    renderPlaces();
  });

  document.querySelector("#type-filter").addEventListener("change", (event) => {
    state.type = event.target.value;
    renderPlaces();
  });

  document.querySelector("#search-input").addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    renderPlaces();
  });
};

const bindSubmitForm = () => {
  document.querySelector("#submit-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const type = formData.get("type");
    places.unshift({
      id: Date.now(),
      name: formData.get("name"),
      city: formData.get("city"),
      type,
      status: "draft",
      featured: false,
      emoji: type === "food" ? "🍽️" : "📍",
      price: formData.get("price"),
      address: formData.get("address") || "待补充",
      heat: 45,
      value: 80,
      risk: 15,
      freshness: 100,
      source: "用户提交预览 · 待后台审核",
      sourceUrl: formData.get("sourceUrl"),
      description: formData.get("reason"),
      avoid: "待管理员补充避雷信息。",
      tags: ["用户推荐", "待审核"],
    });
    persistAndRender();
    event.currentTarget.reset();
    document.querySelector("#admin").scrollIntoView({ behavior: "smooth" });
  });
};

const bindEditForm = () => {
  document.querySelector("#edit-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const place = places.find((item) => item.id === Number(formData.get("id")));
    if (!place) return;

    place.name = formData.get("name").trim();
    place.city = formData.get("city").trim();
    place.type = formData.get("type");
    place.status = formData.get("status");
    place.featured = formData.has("featured");
    place.emoji = formData.get("emoji").trim() || (place.type === "food" ? "🍽️" : "📍");
    place.price = formData.get("price").trim();
    place.address = formData.get("address").trim() || "待补充";
    place.source = formData.get("source").trim() || "后台维护 · 待补充来源";
    place.sourceUrl = formData.get("sourceUrl").trim();
    place.description = formData.get("description").trim();
    place.avoid = formData.get("avoid").trim();
    place.tags = formData
      .get("tags")
      .split(/[,，]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
    place.heat = Number(formData.get("heat")) || 0;
    place.value = Number(formData.get("value")) || 0;
    place.risk = Number(formData.get("risk")) || 0;
    place.freshness = Number(formData.get("freshness")) || 0;

    document.querySelector("#edit-dialog").close();
    persistAndRender();
  });
};

const exportJson = () => {
  const blob = new Blob([JSON.stringify(places, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `foodvibe-places-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

const importJson = async (file) => {
  if (!file) return;

  try {
    const text = await file.text();
    const importedPlaces = JSON.parse(text);
    if (!Array.isArray(importedPlaces)) {
      throw new Error("JSON 顶层必须是数组");
    }
    places = importedPlaces.map((place, index) => ({
      id: Number(place.id) || Date.now() + index,
      name: place.name || "未命名地点",
      city: place.city || "未知城市",
      type: place.type === "travel" ? "travel" : "food",
      status: place.status === "published" ? "published" : "draft",
      featured: Boolean(place.featured),
      emoji: place.emoji || (place.type === "travel" ? "📍" : "🍽️"),
      price: place.price || "待补充",
      address: place.address || "待补充",
      heat: Number(place.heat) || 0,
      value: Number(place.value) || 0,
      risk: Number(place.risk) || 0,
      freshness: Number(place.freshness) || 0,
      source: place.source || "导入数据 · 待补充来源",
      sourceUrl: place.sourceUrl || "",
      description: place.description || "待补充推荐理由。",
      avoid: place.avoid || "待补充避雷提醒。",
      tags: Array.isArray(place.tags) ? place.tags : ["导入"],
    }));
    persistAndRender();
    alert("导入成功。");
  } catch (error) {
    alert(`导入失败：${error.message}`);
  }
};

const bindDataTools = () => {
  document.querySelector("#export-json").addEventListener("click", exportJson);

  document.querySelector("#import-json").addEventListener("change", (event) => {
    importJson(event.target.files[0]);
    event.target.value = "";
  });

  document.querySelector("#reset-data").addEventListener("click", () => {
    if (!confirm("确定恢复种子数据？当前浏览器里的修改会被覆盖。")) return;
    places = JSON.parse(JSON.stringify(initialPlaces));
    persistAndRender();
  });
};

const bindGlobalClicks = () => {
  document.addEventListener("click", (event) => {
    const detailButton = event.target.closest("[data-detail-id]");
    if (detailButton) {
      openDetail(detailButton.dataset.detailId);
      return;
    }

    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;

    if (actionButton.dataset.action === "edit") {
      openEdit(actionButton.dataset.id);
      return;
    }

    if (actionButton.dataset.action === "delete-place") {
      if (!confirm("确定删除这个地点？")) return;
      places = places.filter((item) => item.id !== Number(actionButton.dataset.id));
      document.querySelector("#edit-dialog").close();
      persistAndRender();
      return;
    }

    const place = places.find((item) => item.id === Number(actionButton.dataset.id));
    if (!place) return;

    if (actionButton.dataset.action === "toggle-status") {
      place.status = place.status === "published" ? "draft" : "published";
    }

    if (actionButton.dataset.action === "toggle-featured") {
      place.featured = !place.featured;
      if (place.featured) place.status = "published";
    }

    persistAndRender();
  });

  document.querySelector(".dialog-close").addEventListener("click", () => {
    document.querySelector("#place-dialog").close();
  });

  document.querySelector(".edit-close").addEventListener("click", () => {
    document.querySelector("#edit-dialog").close();
  });
};

renderAll();
bindFilters();
bindSubmitForm();
bindEditForm();
bindDataTools();
bindGlobalClicks();
