import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import ProtectedRoute from './ProtectedRoute';
import PersistLogin from '../component/PersistLogin';
import Layout from '../component/Layout';
import ImportListPage from '../pages/Import/ImportListPage';
import ImportCreatePage from '../pages/Import/ImportCreatePage';



const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                {/* public routes */}
                <Route path="login" element={<Login />} />
                <Route path="unauthorized" element={<p>Unauthorized</p>} />

                {/* we want to protect these routes */}
                <Route element={<PersistLogin />}>
                    <Route element={<ProtectedRoute allowedRoles={["STAFF", "ADMIN"]} />}>
                        <Route path="/" element={<h1>Home Page</h1>} />
                        <Route path="/imports" element={<ImportListPage />} />
                        <Route path="/imports/new" element={<ImportCreatePage />} />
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
