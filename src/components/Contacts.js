import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addContact, removeContact, editContact } from "../store/contactsSlice";
import { Container, Input, Button, Card } from "../styles";

export default function Contacts() {
    const dispatch = useDispatch();
    const contacts = useSelector(state => state.contacts);

    const [form, setForm] = useState({
        id: null,
        name: "",
        email: "",
        phone: ""
    });

    const [editing, setEditing] = useState(false);

    const handleSubmit = () => {
        if (!form.name || !form.email || !form.phone) return;

        if (editing) {
        dispatch(editContact(form));
        setEditing(false);
        } else {
        dispatch(addContact({ ...form, id: Date.now() }));
        }

        setForm({ id: null, name: "", email: "", phone: "" });
    };

    const handleEdit = (contact) => {
        setForm(contact);
        setEditing(true);
    };

    return (
        <Container>
        <h1>Lista de Contatos</h1>

        <Input placeholder="Nome"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
        />

        <Input placeholder="Email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
        />

        <Input placeholder="Telefone"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
        />

        <Button onClick={handleSubmit}>
            {editing ? "Salvar" : "Adicionar"}
        </Button>

        {contacts.map(c => (
            <Card key={c.id}>
            <p><b>Nome:</b> {c.name}</p>
            <p><b>Email:</b> {c.email}</p>
            <p><b>Telefone:</b> {c.phone}</p>

            <Button onClick={() => handleEdit(c)}>Editar</Button>
            <Button onClick={() => dispatch(removeContact(c.id))}>
                Remover
            </Button>
            </Card>
        ))}
        </Container>
    );
}