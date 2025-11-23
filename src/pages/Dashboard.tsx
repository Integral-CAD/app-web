import { RequireAuth, useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router";
import { Button, Checkbox, Container, Group, Modal, Stack, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { isNotEmpty, useForm } from "@mantine/form";
import { useAgency } from "../hooks/useAgency";

const DashboardPage = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const { agencyList } = useAgency();
    
    const [newAgencyModalOpened, { open: openNewAgencyModal, close: closeNewAgencyModal }] =
        useDisclosure(false);
    const newAgencyForm = useForm({
        mode: 'uncontrolled',
        validateInputOnChange: true,
        initialValues: {
            'name': '',
            'confirm': false,
        },
        validate: {
           'name': isNotEmpty('Agency name cannot be empty'),
           'confirm': isNotEmpty('Please confirm that you are sure you want to create an agency')
        },
    });
    const handleSubmit = (values: any) => {
        fetch('/api/v1/agencies', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(values),
        }).then((res) => {
            if (res.status === 200) {
                res.json().then((data) => {
                    navigate(`/agencies/${data.id}`)
                });
            } else {
                // setError(true);
            }
        });
    };

    return (
        <RequireAuth>
            <Modal
                size="lg"
                centered
                opened={newAgencyModalOpened}
                onClose={() => {closeNewAgencyModal(); newAgencyForm.reset();}}
                title="Create An Agency"
            >

                <form onSubmit={newAgencyForm.onSubmit((values) => handleSubmit(values))}>
                    <TextInput
                        mt="sm"
                        withAsterisk
                        label="Agency Name"
                        key={newAgencyForm.key('name')}
                        {...newAgencyForm.getInputProps('name')}
                    />

                    <Checkbox
                        mt="md"
                        label="I am certain that no one else has created this agency"
                        key={newAgencyForm.key('confirm')}
                        {...newAgencyForm.getInputProps('confirm', { type: 'checkbox' })}
                    />

                    <Group justify="space-between">
                        <Button disabled={!newAgencyForm.isValid()} type='submit' mt='md' variant="filled" autoContrast>Create Agency</Button>
                        <Button onClick={() => {closeNewAgencyModal(); newAgencyForm.reset();}} mt='md' color='red' variant='light' autoContrast>Cancel</Button>
                    </Group>

                </form>
            </Modal>
            <Container size='md'>
                <Stack
                    align="center"
                    justify="center"
                >
                    <h1>Welcome to Integral CAD</h1>
                    {agencyList.length > 0 ? <h2>Select an Agency</h2> : <></>}
                    {agencyList.map((agency: any) => {
                        return (
                            <Button w="50%" variant='default' key={agency.id} onClick={() => navigate(`/agencies/${agency.id}`)}>{agency.name}</Button>
                        )
                    })}

                    <h3 style={{ marginBottom: 0 }}>Don't see your agency?</h3>
                    <Button onClick={openNewAgencyModal} variant="filled" autoContrast>Create An Agency</Button>
                </Stack>
            </Container>
        </RequireAuth>
    )
}

export default DashboardPage;