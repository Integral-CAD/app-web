import { Link, useParams } from "react-router-dom";
import { RequireAuth, useAuth } from "../hooks/useAuth";
import { useEffect } from "react";
import { Button, Checkbox, Container, Group, Modal, Table, TextInput } from "@mantine/core";
import { isEmail, useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { useAgency } from "../hooks/useAgency";
import SimpleLink from "../components/SimpleLink";

const MembersPage = () => {
    const { agencyId } = useParams();
    const { token } = useAuth();
    const { currentAgency, memberList, updateMembers, setCurrentAgencyId } = useAgency();

    useEffect(() => {
        setCurrentAgencyId(agencyId);
    }, [agencyId])

    const form = useForm({
        mode: 'uncontrolled',
        validateInputOnChange: true,
        initialValues: {
            'userEmail': '',
            'dispatcher': false,
            'admin': false,
        },
        validate: {
            'userEmail': isEmail('Must be a valid email'),
        },
    });

    const [newMemberModalOpened, { open: openNewMemberModal, close: closeNewMemberModal }] =
        useDisclosure(false);

    const handleSubmit = (values: any) => {
        fetch('/api/v1/agencies/members', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                agencyId: agencyId,
                ...values
            }),
        }).then((res) => {
            if (res.status === 200) {
                res.json().then((_data) => {
                    updateMembers();
                    form.reset();
                    closeNewMemberModal()
                });
            } else {
                form.setFieldError('userEmail', 'No user exists with that email or they are already a member');
            }
        });
    };

    return (
        <RequireAuth>
            <Modal
                size="md"
                centered
                opened={newMemberModalOpened}
                onClose={() => {closeNewMemberModal();form.reset();}}
                title="Add Member"
            >
                <form onSubmit={form.onSubmit((values) => handleSubmit(values))}>
                    <TextInput
                        withAsterisk
                        label="Email"
                        placeholder="their@email.com"
                        data-1p-ignore data-lpignore="true" data-protonpass-ignore="true"
                        key={form.key('userEmail')}
                        {...form.getInputProps('userEmail')}
                    />
                    <Group>
                        <Checkbox
                            mt="md"
                            label="Dispatcher"
                            key={form.key('dispatcher')}
                            {...form.getInputProps('dispatcher', { type: 'checkbox' })}
                        />
                        <Checkbox
                            mt="md"
                            label="Agency Admin"
                            key={form.key('admin')}
                            {...form.getInputProps('admin', { type: 'checkbox' })}
                        />
                    </Group>
                    <Group justify="space-between">
                        <Button disabled={!form.isValid()} type='submit' mt='md' w='40%' autoContrast>Add Member</Button>
                        <Button onClick={() => {closeNewMemberModal(); form.reset();}} mt='md' color='red' variant="light" autoContrast>Cancel</Button>
                    </Group>
                </form>
            </Modal>
            <Container size='md'>
                <Group justify="space-between">
                    <h2><SimpleLink to={`/agencies/${agencyId}`}>{currentAgency?.name ?? 'Unknown Agency'}</SimpleLink></h2>
                    <i><Link to={`/agencies/${agencyId}`}>Agency Home</Link></i>
                </Group>
                <Group justify="space-between">
                    <h3>{memberList.length} Members</h3>
                    <Button onClick={openNewMemberModal} autoContrast>Add Member</Button>
                </Group>
                <Table>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Display Name</Table.Th>
                            <Table.Th>Email</Table.Th>
                            <Table.Th>Dispatcher</Table.Th>
                            <Table.Th>Agency Admin</Table.Th>
                            {/* <Table.Th>Raw</Table.Th> */}
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {memberList.map((member: any) => {
                            return (
                                <Table.Tr key={member.userId}>
                                    <Table.Td>{member.user.displayName}</Table.Td>
                                    <Table.Td>{member.user.email}</Table.Td>
                                    <Table.Td>{member.dispatcher ? 'Yes' : 'No'}</Table.Td>
                                    <Table.Td>{member.admin ? 'Yes' : 'No'}</Table.Td>
                                    {/* <Table.Td>{JSON.stringify(member)}</Table.Td> */}
                                </Table.Tr>
                            )
                        })}
                    </Table.Tbody>
                </Table>
            </Container>
        </RequireAuth>
    )
}

export default MembersPage;