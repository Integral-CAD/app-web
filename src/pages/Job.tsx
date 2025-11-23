import { Link, useParams } from "react-router-dom";
import { RequireAuth, useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { Button, Group, Modal, rem, TextInput, Text, Container, Table } from "@mantine/core";
import { useDisclosure } from '@mantine/hooks'
import { useAgency } from "../hooks/useAgency";
import SimpleLink from "../components/SimpleLink";

const isToday = (date: Date) => {
    const today = new Date();
    return (
        date.getDate() == today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
    );
};
export const callDate = (date: number) => {
    const cd = new Date(date * 1000);
    if (isToday(cd)) {
        return cd.toLocaleTimeString();
    } else {
        return cd.toLocaleString().replace(',', '');
    }
};

const JobPage = () => {
    const { agencyId, jobId } = useParams();
    const { token } = useAuth();
    const { currentAgency, setCurrentAgencyId, getMember } = useAgency();
    const [job, setJob] = useState<undefined | any>(undefined);
    useEffect(() => {
        setCurrentAgencyId(agencyId);
    }, [agencyId])

    const [newComment, setNewComment] = useState('');
    const [closeModalOpened, { open: openCloseModal, close: closeCloseModal }] =
        useDisclosure(false);

    const updateJob = () => fetch(`/api/v1/jobs?job_id=${jobId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    }).then((raw) => raw.json())
        .then((data) => setJob(data));
    useEffect(() => {
        updateJob();
        const interval = setInterval(updateJob, 1000);
        return () => clearInterval(interval)
    }, [jobId, token])



    const submitComment = (event: any) => {
        event.preventDefault();

        if (newComment.trim() == '') {
            setNewComment('');
            return;
        }

        fetch('/api/v1/jobs/comments', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                jobId: jobId,
                comment: newComment,
            }),
        }).then(() => {
            setNewComment('');
            updateJob();
        });
    };
    const closeJob = () => {
        fetch(`/api/v1/jobs?job_id=${jobId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }).then(() => {
            setNewComment('');
            closeCloseModal();
            updateJob();
        });
    };


    return (
        <RequireAuth>
            <Modal
                size="lg"
                centered
                opened={closeModalOpened}
                onClose={closeCloseModal}
                title="Confirm"
            >
                <Text span>You are about to close this job. </Text>
                <Text span c="red">
                    This will prevent any further changes, unassign all units, and cannot
                    be undone.
                </Text>
                <Group justify='space-between' pt="lg">
                    <Button onClick={closeJob} color="red" autoContrast>
                        Confirm and Close
                    </Button>
                    <Button onClick={closeCloseModal} variant='light' autoContrast>Cancel</Button>
                </Group>
            </Modal>

            <Container size='md'>
                <Group justify="space-between">
                    <h2><SimpleLink to={`/agencies/${agencyId}`}>{currentAgency?.name ?? 'Unknown Agency'}</SimpleLink></h2>
                    <i><Link to={`/agencies/${agencyId}`}>Agency Home</Link></i>
                </Group>

                <Group justify="space-between">
                    <h3>{job?.synopsis}</h3>
                    {job?.closedAt == null && (
                        <Button color="red" onClick={() => openCloseModal()}>
                            Close Job
                        </Button>
                    )}
                </Group>
                <Table variant="vertical" layout="fixed" >
                    <Table.Tbody>
                        <Table.Tr>
                            <Table.Th w={200}><b>Call Address</b></Table.Th>
                            <Table.Td>{job?.callAddress.fullAddress}</Table.Td>
                        </Table.Tr>
                        <Table.Tr>
                            <Table.Th><b>Caller Name</b></Table.Th>
                            <Table.Td>{job?.caller.name}</Table.Td>
                        </Table.Tr>
                        <Table.Tr>
                            <Table.Th><b>Caller Phone Number</b></Table.Th>
                            <Table.Td>{job?.caller.phoneNumber}</Table.Td>
                        </Table.Tr>

                        <Table.Tr>
                            <Table.Th><b>Opened At</b></Table.Th>
                            <Table.Td>{callDate(job?.createdAt)}</Table.Td>
                        </Table.Tr>
                        <Table.Tr>
                            <Table.Th><b>Opened By</b></Table.Th>
                            <Table.Td>{getMember(job?.createdBy)?.user.displayName ?? "Unknown"}</Table.Td>
                        </Table.Tr>
                        {job?.closedAt != null ? <>
                            <Table.Tr>
                                <Table.Th><b>Closed At</b></Table.Th>
                                <Table.Td>{callDate(job.closedAt)}</Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Th><b>Closed By</b></Table.Th>
                                <Table.Td>{getMember(job.closedBy)?.user.displayName ?? "Unknown"}</Table.Td>
                            </Table.Tr>
                        </> : <></>}
                    </Table.Tbody>
                </Table>

                <Container mt='md'>
                    {job?.closedAt == null && (
                        <form onSubmit={(e) => submitComment(e)}>
                            <Group>
                                <TextInput
                                    placeholder="New Comment"
                                    value={newComment}
                                    style={{ flexGrow: 2 }}
                                    onChange={(e) => setNewComment(e.target.value)}
                                ></TextInput>
                                <Button maw={rem('150')} type="submit">
                                    Add Comment
                                </Button>
                            </Group>
                        </form>
                    )}
                    <div>
                        {job?.comments.sort((a: any, b: any) => b.createdAt - a.createdAt).map((comment: any) => {
                            return <p key={comment.id}>{comment.comment} - <i>{callDate(comment.createdAt)}</i></p>
                        })}
                    </div>
                </Container>
            </Container>
        </RequireAuth>
    )
}

export default JobPage;