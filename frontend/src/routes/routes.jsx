import { createBrowserRouter, createHashRouter } from "react-router-dom";
import App from "../App.jsx";
import DashboardHome from "../pages/dashboardHome/dashboardHome.jsx";
import Products from "../pages/products/products.jsx";
import Categories from "../pages/categories/categories.jsx";
import Suppliers from "../pages/suppliers/suppliers.jsx";
import StockMovements from "../pages/stockMovements/stockMovements.jsx";
import Users from "../pages/users/users.jsx";

const ROUTE_CONFIG = [
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <DashboardHome /> },
      { path: "products", element: <Products /> },
      { path: "categories", element: <Categories /> },
      { path: "suppliers", element: <Suppliers /> },
      { path: "movements", element: <StockMovements /> },
      { path: "users", element: <Users /> },
    ],
  },
];

const useHashRouter = import.meta.env.VITE_DEMO_MODE === "true";
const router = useHashRouter
  ? createHashRouter(ROUTE_CONFIG)
  : createBrowserRouter(ROUTE_CONFIG);

export default router;
