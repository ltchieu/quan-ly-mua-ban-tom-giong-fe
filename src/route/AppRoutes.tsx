import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import ProtectedRoute from './ProtectedRoute';
import PersistLogin from '../component/PersistLogin';
import Layout from '../component/Layout';
import OverviewPage from '../pages/Overview/OverviewPage';
import ImportListPage from '../pages/Import/ImportListPage';
import ImportCreatePage from '../pages/Import/ImportCreatePage';
import ImportDetailPage from '../pages/Import/ImportDetailPage';
import ExportListPage from '../pages/Export/ExportListPage';
import ExportCreatePage from '../pages/Export/ExportCreatePage';
import ExportDetailPage from '../pages/Export/ExportDetailPage';
import CustomerListPage from '../pages/Customer/CustomerListPage';
import CustomerDebtListPage from '../pages/Customer/CustomerDebtListPage';
import CustomerCreatePage from '../pages/Customer/CustomerCreatePage';
import CustomerDetailPage from '../pages/Customer/CustomerDetailPage';
import SupplierListPage from '../pages/Supplier/SupplierListPage';
import SupplierCreatePage from '../pages/Supplier/SupplierCreatePage';
import SupplierDetailPage from '../pages/Supplier/SupplierDetailPage';
import ShrimpListPage from '../pages/Shrimp/ShrimpListPage';
import ShrimpCreatePage from '../pages/Shrimp/ShrimpCreatePage';
import ShrimpDetailPage from '../pages/Shrimp/ShrimpDetailPage';
import BatchListPage from '../pages/Batch/BatchListPage';
import BatchDetailPage from '../pages/Batch/BatchDetailPage';
import InventoryListPage from '../pages/Inventory/InventoryListPage';
import InventoryDetailPage from '../pages/Inventory/InventoryDetailPage';


const AppRoutes = () => {
    return (
        <Routes>
            {/* public routes */}
            <Route path="login" element={<Login />} />
            <Route path="unauthorized" element={<p>Unauthorized</p>} />

            <Route path="/" element={<Layout />}>
                {/* we want to protect these routes */}
                <Route element={<PersistLogin />}>
                    <Route element={<ProtectedRoute allowedRoles={["STAFF", "ADMIN"]} />}>
                        <Route path="/" element={<OverviewPage />} />
                        <Route path="/imports" element={<ImportListPage />} />
                        <Route path="/imports/new" element={<ImportCreatePage />} />
                        <Route path="/imports/:id/edit" element={<ImportCreatePage />} />
                        <Route path="/imports/:id" element={<ImportDetailPage />} />
                        <Route path="/exports" element={<ExportListPage />} />
                        <Route path="/exports/new" element={<ExportCreatePage />} />
                        <Route path="/exports/:id" element={<ExportDetailPage />} />
                        <Route path="/customer" element={<CustomerListPage />} />
                        <Route path="/customer/debts" element={<CustomerDebtListPage />} />
                        <Route path="/customer/new" element={<CustomerCreatePage />} />
                        <Route path="/customer/:id" element={<CustomerDetailPage />} />
                        <Route path="/supplier" element={<SupplierListPage />} />
                        <Route path="/supplier/new" element={<SupplierCreatePage />} />
                        <Route path="/supplier/:id" element={<SupplierDetailPage />} />
                        <Route path="/shrimp" element={<ShrimpListPage />} />
                        <Route path="/shrimp/new" element={<ShrimpCreatePage />} />
                        <Route path="/shrimp/:id" element={<ShrimpDetailPage />} />
                        <Route path="/batch" element={<BatchListPage />} />
                        <Route path="/batch/:id" element={<BatchDetailPage />} />
                        <Route path="/inventories" element={<InventoryListPage />} />
                        <Route path="/inventories/:id" element={<InventoryDetailPage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                        <Route path="/admin" element={<h1>Admin Page</h1>} />
                    </Route>
                </Route>

                {/* catch all */}
                <Route path="*" element={<p>Missing</p>} />
            </Route>
        </Routes>
    );
}

export default AppRoutes;

