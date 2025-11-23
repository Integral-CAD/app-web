import { Link, useParams } from "react-router-dom";
import { RequireAuth, useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { Container, Group } from "@mantine/core";
import { JobsTable } from "../components/JobsTable";
import { useAgency } from "../hooks/useAgency";
import SimpleLink from "../components/SimpleLink";

const AllJobsPage = () => {
    const { token } = useAuth();
    const { agencyId } = useParams();
    const { currentAgency, setCurrentAgencyId } = useAgency();
    const [jobsList, setJobsList] = useState([]);
    useEffect(() => {
        setCurrentAgencyId(agencyId);
    }, [agencyId])

    useEffect(() => {
        const updateJobs = () =>
            fetch(`/api/v1/jobs/list?agency_id=${agencyId}&closed=true`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            .then((raw) => raw.json())
            .then((data) => setJobsList(data.sort((a: any, b: any) => b.createdAt - a.createdAt)))
        updateJobs()
        const interval = setInterval(updateJobs, 1000)

        return () => clearInterval(interval)
    }, [agencyId, token])

    return (
        <RequireAuth>
            <Container size='md'>
                <Group justify="space-between">
                    <h2><SimpleLink to={`/agencies/${agencyId}`}>{currentAgency?.name ?? 'Unknown Agency'}</SimpleLink></h2>
                    <i><Link to={`/agencies/${agencyId}`}>Agency Home</Link></i>
                </Group>
                <Group justify="space-between">
                    <h3>All Jobs</h3>
                </Group>
                <JobsTable jobsList={jobsList} />
            </Container>
        </RequireAuth>
    )
}

export default AllJobsPage