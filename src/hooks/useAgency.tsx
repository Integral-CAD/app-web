import React, { useEffect, useState } from 'react';
import { useAuth } from './useAuth';

const AgencyContext = React.createContext<any>(null);

export const AgencyProvider = ({ children }: { children: any }) => {
    const auth = useAuth();

    const [currentAgencyId, setCurrentAgencyId] = useState(undefined)

    const [agencyList, setAgencyList] = useState([]);
    const [currentAgency, setCurrentAgency] = useState(undefined);
    const [memberList, setMemberList] = useState<any[]>([]);

    const updateMembers = () => {
        if (currentAgencyId != undefined) {
            fetch(`/api/v1/agencies/members?agency_id=${currentAgencyId}`, {
                headers: {
                    'Authorization': `Bearer ${auth.token}`
                }
            }).then((raw) => raw.json())
            .then((data) => setMemberList(data));
        }
    };

    useEffect(() => {
        if (auth.token == null) {
            return;
        }
        fetch('/api/v1/agencies', {
            headers: {
                'Authorization': `Bearer ${auth.token}`
            }
        })
        .then((raw) => raw.json())
        .then((agencyList) => {
            console.log(agencyList)
            setAgencyList(agencyList.sort((a: any, b: any) => a.name === b.name ? 0 : (a.name > b.name ? 1 : -1)))
        })
    }, [auth.token])

    useEffect(() => {
        if (currentAgencyId != undefined) {
            setCurrentAgency(agencyList.find((a: any) => a.id == currentAgencyId))
        }
        if (currentAgencyId != undefined && currentAgency != undefined) {
            updateMembers()
        }
    }, [currentAgencyId, agencyList])

    const getMember = (userId: string) => memberList.find((m) => m.userId == userId)
    
    const value = { agencyList, currentAgency, memberList, getMember, updateMembers, setCurrentAgencyId };

    return (
        <AgencyContext value={value}>{children}</AgencyContext>
    );
};

export const useAgency = () => {
    return React.useContext(AgencyContext);
};
