import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import RequireAuth from '../component/RequireAuth';
import PersistLogin from '../component/PersistLogin';
import Layout from '../component/Layout';

const ROLES = {
    'Admin': "Admin",
    'Staff': "Staff"
}

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                {/* public routes */}
                <Route path="login" element={<Login />} />
                <Route path="unauthorized" element={<p>Unauthorized</p>} />

                {/* we want to protect these routes */}
                <Route element={<PersistLogin />}>
                    <Route element={<RequireAuth allowedRoles={[ROLES.Staff, ROLES.Admin]} />}>
                        <Route path="/" element={<h1>Home Page</h1>} />
                    </Route>

                    <Route element={<RequireAuth allowedRoles={[ROLES.Admin]} />}>
                        <Route path="admin" element={<h1>Admin Page</h1>} />
                    </Route>
                </Route>

                {/* catch all */}
                <Route path="*" element={<p>Missing</p>} />
            </Route>
        </Routes>
    );
}

export default AppRoutes;
