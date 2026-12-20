const STORAGE_KEY = "stock_api_demo_db_v1";

const INITIAL_DEMO_DATA = {
  categories: [
    { id: 1, name: "Periféricos", description: "Teclados, mouses, headsets e acessórios de escritório" },
    { id: 2, name: "Monitores", description: "Telas IPS e ultrawide para estações de trabalho" },
    { id: 3, name: "Armazenamento", description: "SSDs NVMe, HDs externos e pendrives" },
    { id: 4, name: "Rede e Conectividade", description: "Roteadores, switches e cabos estruturados" },
  ],
  suppliers: [
    {
      id: 1,
      company_name: "TechPrime Distribuidora Ltda",
      cnpj: "12345678000190",
      email: "contato@techprime.com.br",
      phone: "11988776655",
      address: "Av. Paulista, 1450 - São Paulo, SP",
    },
    {
      id: 2,
      company_name: "SulHardware Suprimentos S.A.",
      cnpj: "23456789000145",
      email: "vendas@sulhardware.com.br",
      phone: "48999887766",
      address: "Rua das Palmeiras, 320 - Florianópolis, SC",
    },
    {
      id: 3,
      company_name: "ConectaNet Atacado",
      cnpj: "34567890000112",
      email: "comercial@conectanet.com.br",
      phone: "41991234567",
      address: "Av. Sete de Setembro, 980 - Curitiba, PR",
    },
  ],
  users: [
    {
      id: 1,
      name: "Marina Costa",
      email: "marina@stockapi.com",
      password: "demo1234",
      role: "admin",
      creationDate: "2026-08-10T12:00:00.000Z",
    },
    {
      id: 2,
      name: "Lucas Ferreira",
      email: "lucas@stockapi.com",
      password: "demo1234",
      role: "employee",
      creationDate: "2026-09-15T14:30:00.000Z",
    },
    {
      id: 3,
      name: "Beatriz Almeida",
      email: "beatriz@stockapi.com",
      password: "demo1234",
      role: "employee",
      creationDate: "2026-10-02T09:15:00.000Z",
    },
  ],
  products: [
    {
      id: 1,
      name: "Teclado Mecânico Compacto",
      description: "Switch tátil, layout ABNT2 com iluminação branca",
      sku: "TEC00101",
      price: 349.9,
      quantity: 28,
      category_id: 1,
      supplier_id: 1,
    },
    {
      id: 2,
      name: "Mouse Sem Fio Ergonômico",
      description: "Sensor óptico 4000 DPI com recarga USB-C",
      sku: "MOU00204",
      price: 189.5,
      quantity: 7,
      category_id: 1,
      supplier_id: 1,
    },
    {
      id: 3,
      name: "Monitor 27 Polegadas QHD",
      description: "Painel IPS 75Hz com ajuste de altura e HDMI/DisplayPort",
      sku: "MON00310",
      price: 1490.0,
      quantity: 14,
      category_id: 2,
      supplier_id: 2,
    },
    {
      id: 4,
      name: "SSD NVMe 1TB PCIe 4.0",
      description: "Leitura até 5000 MB/s para notebooks e desktops",
      sku: "SSD00412",
      price: 429.0,
      quantity: 5,
      category_id: 3,
      supplier_id: 2,
    },
    {
      id: 5,
      name: "Switch Gigabit 8 Portas",
      description: "Carcaça metálica plug-and-play para escritórios",
      sku: "NET00508",
      price: 215.0,
      quantity: 19,
      category_id: 4,
      supplier_id: 3,
    },
    {
      id: 6,
      name: "Headset USB com Cancelamento",
      description: "Microfone articulado e almofadas macias para chamadas",
      sku: "HDS00602",
      price: 279.0,
      quantity: 9,
      category_id: 1,
      supplier_id: 1,
    },
  ],
  movements: [
    {
      id: 1,
      product_id: 1,
      user_id: 1,
      type: "ENTRY",
      quantity: 20,
      reason: "Reposição mensal do fornecedor TechPrime",
      created_at: "2026-12-10T10:30:00.000Z",
    },
    {
      id: 2,
      product_id: 2,
      user_id: 2,
      type: "EXIT",
      quantity: 8,
      reason: "Expedição para pedido corporativo #412",
      created_at: "2026-12-12T15:10:00.000Z",
    },
    {
      id: 3,
      product_id: 3,
      user_id: 1,
      type: "ENTRY",
      quantity: 6,
      reason: "Compra de lote para novas estações",
      created_at: "2026-12-14T11:00:00.000Z",
    },
    {
      id: 4,
      product_id: 4,
      user_id: 3,
      type: "EXIT",
      quantity: 5,
      reason: "Atualização de máquinas do setor de engenharia",
      created_at: "2026-12-16T16:45:00.000Z",
    },
    {
      id: 5,
      product_id: 6,
      user_id: 2,
      type: "ADJUSTMENT",
      quantity: 2,
      reason: "Ajuste após conferência física de inventário",
      created_at: "2026-12-18T09:20:00.000Z",
    },
  ],
};

const RESOURCE_MAP = {
  "/products": "products",
  "/categories": "categories",
  "/suppliers": "suppliers",
  "/stock-movements": "movements",
  "/users": "users",
};

function loadDemoDb() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    return structuredClone(INITIAL_DEMO_DATA);
  }
  const initial = structuredClone(INITIAL_DEMO_DATA);
  saveDemoDb(initial);
  return initial;
}

function saveDemoDb(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export function resetDemoData() {
  const initial = structuredClone(INITIAL_DEMO_DATA);
  saveDemoDb(initial);
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function parseBody(rawData) {
  if (!rawData) return {};
  if (typeof rawData === "string") {
    try {
      return JSON.parse(rawData);
    } catch {
      return {};
    }
  }
  return rawData;
}

function buildResponse(config, status, data) {
  return {
    data,
    status,
    statusText: status >= 200 && status < 300 ? "OK" : "Error",
    headers: {},
    config,
  };
}

export async function demoAdapter(config) {
  const method = (config.method || "get").toLowerCase();
  const cleanUrl = (config.url || "").split("?")[0];
  const segments = cleanUrl.split("/").filter(Boolean);
  const baseRoute = `/${segments[0] || ""}`;
  const itemId = segments[1] ? Number(segments[1]) : null;
  const collectionKey = RESOURCE_MAP[baseRoute];

  if (!collectionKey) {
    return Promise.reject({
      response: buildResponse(config, 404, { error: "Recurso não encontrado" }),
    });
  }

  const db = loadDemoDb();
  const list = db[collectionKey] || [];
  const body = parseBody(config.data);

  if (method === "get") {
    return buildResponse(config, 200, list);
  }

  if (method === "post") {
    const now = new Date().toISOString();
    const created = {
      id: nextId(list),
      ...body,
      ...(collectionKey === "movements" ? { created_at: now } : {}),
      ...(collectionKey === "users" ? { creationDate: now } : {}),
    };
    db[collectionKey] = [...list, created];
    saveDemoDb(db);
    return buildResponse(config, 201, created);
  }

  if (method === "put" && itemId !== null) {
    const index = list.findIndex((item) => Number(item.id) === itemId);
    if (index === -1) {
      return Promise.reject({
        response: buildResponse(config, 404, { error: "Registro não encontrado" }),
      });
    }
    const updated = { ...list[index], ...body, id: itemId };
    db[collectionKey][index] = updated;
    saveDemoDb(db);
    return buildResponse(config, 200, updated);
  }

  if (method === "delete" && itemId !== null) {
    const exists = list.some((item) => Number(item.id) === itemId);
    if (!exists) {
      return Promise.reject({
        response: buildResponse(config, 404, { error: "Registro não encontrado" }),
      });
    }
    db[collectionKey] = list.filter((item) => Number(item.id) !== itemId);
    saveDemoDb(db);
    return buildResponse(config, 200, { message: "Registro removido com sucesso" });
  }

  return Promise.reject({
    response: buildResponse(config, 405, { error: "Método não suportado" }),
  });
}
