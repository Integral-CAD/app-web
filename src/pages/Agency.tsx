import { Link, useNavigate, useParams } from "react-router-dom";
import { RequireAuth, useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { Button, Center, Container, Group, Modal, TextInput } from "@mantine/core";
import { JobsTable } from "../components/JobsTable";
import { useDisclosure } from "@mantine/hooks";
import { isNotEmpty, useForm } from "@mantine/form";
import { useAgency } from "../hooks/useAgency";

const AgencyPage = () => {
    const { agencyId } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();
    const [jobsList, setJobsList] = useState([]);

    const { currentAgency, setCurrentAgencyId } = useAgency();
    useEffect(() => {
        setCurrentAgencyId(agencyId);
    }, [agencyId])

    // Loop to update job list
    useEffect(() => {
        const updateJobs = () =>
            fetch(`/api/v1/jobs/list?agency_id=${agencyId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            .then((raw) => raw.json())
            .then((data) => setJobsList(data.filter((job: any) => job.closedAt == null).sort((a: any, b: any) => b.createdAt - a.createdAt)))
        updateJobs()
        const interval = setInterval(updateJobs, 1000)

        return () => clearInterval(interval)
    }, [agencyId, token])

    const [newJobModalOpened, { open: openNewJobModal, close: closeNewJobModal }] =
        useDisclosure(false);
    const newJobForm = useForm({
        mode: 'uncontrolled',
        validateInputOnChange: true,
        initialValues: {
            'agencyId': agencyId,
            'synopsis': '',
            'callerName': '',
            'callerPhoneNumber': '',
            'callAddress': '',
        },
        validate: {
            'synopsis': isNotEmpty('Synopsis cannot be empty'),
        },
    });
    const handleSubmit = (values: any) => {
        fetch('/api/v1/jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                ...values
            }),
        }).then((res) => {
            if (res.status === 200) {
                res.json().then((data) => {
                    navigate(`/agencies/${agencyId}/jobs/${data.id}`)
                });
            } else {
                // TODO
            }
        });
    };

    return (
        <RequireAuth>
            <Modal
                size="lg"
                centered
                opened={newJobModalOpened}
                onClose={() => {closeNewJobModal(); newJobForm.reset();}}
                title="New Job"
            >
                <form onSubmit={newJobForm.onSubmit((values) => handleSubmit(values))}>
                    <TextInput
                        withAsterisk
                        label="Synopsis"
                        placeholder="A short description of the call"
                        key={newJobForm.key('synopsis')}
                        {...newJobForm.getInputProps('synopsis')}
                    />

                    <TextInput
                        label="Caller Name"
                        placeholder="John Doe"
                        key={newJobForm.key('callerName')}
                        {...newJobForm.getInputProps('callerName')}
                    />

                    <TextInput
                        label="Caller Phone Number"
                        placeholder="(585) 555-3425"
                        key={newJobForm.key('callerPhoneNumber')}
                        {...newJobForm.getInputProps('callerPhoneNumber')}
                    />

                    <TextInput
                        label="Call Address"
                        placeholder="1 Lomb Memorial Drive, Rochester"
                        key={newJobForm.key('callAddress')}
                        {...newJobForm.getInputProps('callAddress')}
                    />
                
                    <Group justify="space-between">
                        <Button disabled={!newJobForm.isValid()} type='submit' mt='md' variant="filled" autoContrast>Open Job</Button>
                        <Button onClick={() => {closeNewJobModal(); newJobForm.reset();}} mt='md' color='red' variant='light' autoContrast>Cancel</Button>
                    </Group>
                </form>
            </Modal>
            <Container size='md'>
                <Group justify="space-between">
                    <h2>{currentAgency != undefined ? currentAgency.name : ''}</h2>
                    <i><Link to={`/agencies/${agencyId}/members`}>Members</Link></i>
                </Group>
                <Group justify="space-between">
                    <h3>Open Jobs</h3>
                   <i><Link to={`/agencies/${agencyId}/jobs`}>Full Job Log</Link></i>
                </Group>
                <JobsTable jobsList={jobsList} />
                <Center>
                    <Button onClick={openNewJobModal} mt='md' w='50%' variant="filled" autoContrast>New Job</Button>
                </Center>
            </Container>
        </RequireAuth>
    )
}

export default AgencyPage
