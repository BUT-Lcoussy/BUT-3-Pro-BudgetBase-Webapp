import { Navigate, useParams } from "react-router-dom";
import { useYears } from "../contexts/YearsContext";

import AnalyseDetailPage from "../pages/AnalyseDetailPage";

export default function DetailRouteGuard() {
    const { year } = useParams();
    const { availableYears, loading } = useYears();

    if (loading) return null;

    if (!availableYears.includes(year)) {
        return <Navigate to={`/${year}`} replace />;
    }

    return <AnalyseDetailPage />;
};