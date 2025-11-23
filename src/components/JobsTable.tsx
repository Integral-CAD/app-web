import { Table } from "@mantine/core"
import { useNavigate } from "react-router"
import { callDate } from "../pages/Job";

export const JobsTable = ({jobsList}: {jobsList: any[]}) => {
    const navigate = useNavigate();
    
    return (
        <Table>
            <Table.Thead>
                <Table.Tr>
                    <Table.Th>Synopsis</Table.Th>
                    <Table.Th>Location</Table.Th>
                    <Table.Th>Opened At</Table.Th>
                    <Table.Th>Closed At</Table.Th>
                    <Table.Th>Comments</Table.Th>
                </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
                {jobsList && jobsList.map((job: any) => {
                    return (
                        <Table.Tr onClick={() => navigate(`/agencies/${job.agencyId}/jobs/${job.id}`)} key={job.id}>
                            <Table.Td>{job.synopsis}</Table.Td>
                            <Table.Td>{job.callAddress.fullAddress}</Table.Td>
                            <Table.Td>{callDate(job.createdAt)}</Table.Td>
                            <Table.Td>{job.closedAt == null ? 'OPEN' : callDate(job.closedAt)}</Table.Td>
                            <Table.Td>{job.comments.length}</Table.Td>
                        </Table.Tr>
                    )
                })}
            </Table.Tbody>
        </Table>
    )
}
