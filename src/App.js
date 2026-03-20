import React, { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { createSlice, configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import styled, { ThemeProvider, createGlobalStyle } from "styled-components";

const light = { bg: "#f3f4f6", surface: "#fff", text: "#111", primary: "#2563eb", buttonText: "#fff", border: "#ddd" };
const dark = { bg: "#0f172a", surface: "#1e293b", text: "#e5e7eb", primary: "#38bdf8", buttonText: "#0f172a", border: "#334155" };

const Global = createGlobalStyle`
  body { margin:0; background:${p=>p.theme.bg}; color:${p=>p.theme.text}; font-family:Segoe UI; }
`;

const slice = createSlice({
  name:"app",
  initialState:{
    theme:"light",
    contacts:[{id:1,name:"Rayman",email:"rayman@gmail.com",phone:"(47) 99999-9999",listId:1}],
    lists:[{id:1,name:"Amigos",color:"#3b82f6",open:true}]
  },
  reducers:{
    toggleTheme:s=>{s.theme=s.theme==='light'?'dark':'light'},
    addContact:(s,a)=>{s.contacts.push(a.payload)},
    editContact:(s,a)=>{
    const i=s.contacts.findIndex(c=>c.id===a.payload.id);
    if(i!==-1)s.contacts[i]=a.payload;
    },
    removeContact:(s,a)=>{s.contacts=s.contacts.filter(c=>c.id!==a.payload)},
    addList:(s,a)=>{s.lists.push(a.payload)},
    editList:(s,a)=>{
    const l=s.lists.find(l=>l.id===a.payload.id);
    if(l){l.name=a.payload.name;l.color=a.payload.color}
    },
    removeList:(s,a)=>{
    s.lists=s.lists.filter(l=>l.id!==a.payload);
    s.contacts=s.contacts.map(c=>c.listId===a.payload?{...c,listId:null}:c);
    },
    toggleList:(s,a)=>{
    const l=s.lists.find(l=>l.id===a.payload);
    if(l)l.open=!l.open;
    }
  }
});

const {toggleTheme,addContact,editContact,removeContact,addList,editList,removeList,toggleList}=slice.actions;
const store=configureStore({reducer:{app:slice.reducer}});

const Layout=styled.div`display:flex;min-height:100vh;`;
const Sidebar=styled.div`width:260px;background:${p=>p.theme.surface};padding:20px;border-right:1px solid ${p=>p.theme.border};`;
const Main=styled.div`flex:1;padding:20px;`;

const Button=styled.button`
  padding:10px 14px;margin:5px;border:none;border-radius:6px;
  background:${p=>p.theme.primary};color:${p=>p.theme.buttonText};cursor:pointer;
`;

const Input=styled.input`
  width:100%;padding:12px;margin:8px 0;border-radius:6px;border:1px solid ${p=>p.theme.border};
  box-sizing:border-box;
`;

const RowFlex=styled.div`display:flex;gap:10px;align-items:center;`;

const Select=styled.select`
  width:100%;padding:12px;margin:8px 0;border-radius:6px;
`;

const ColorPreview=styled.div`
  width:40px;height:40px;border-radius:6px;cursor:pointer;
  border:2px solid ${p=>p.theme.border};
  background:${p=>p.color};
  flex-shrink:0;
`;

const Row=styled.div`
  display:grid;grid-template-columns:repeat(5,1fr);
  padding:10px;border-bottom:1px solid ${p=>p.theme.border};text-align:center;
`;

const HeaderRow=styled(Row)`font-weight:bold;`;

const ListBox=styled.div`
  background:${p=>p.color};padding:12px;border-radius:8px;margin:10px 0;color:white;
  display:flex;justify-content:space-between;cursor:pointer;
`;

const ContactItem=styled.div`
  margin:8px 0 8px 15px;cursor:pointer;
  &:hover{background:rgba(255,255,255,0.2);}
`;

const ModalBg=styled.div`position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;justify-content:center;align-items:center;`;

const Modal=styled.div`
  background:${p=>p.theme.surface};padding:30px;border-radius:12px;width:400px;
  display:flex;flex-direction:column;
  position:relative;
`;

const ButtonRow=styled.div`display:flex;justify-content:space-between;margin-top:10px;`;

const ColorModal=styled.div`
  position:absolute;top:80px;left:20px;
  background:${p=>p.theme.surface};padding:15px;border-radius:10px;
  box-shadow:0 10px 30px rgba(0,0,0,0.2);
  z-index:10;
`;

const PresetColors=styled.div`
  display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;
`;

const ColorDot=styled.div`
  width:24px;height:24px;border-radius:50%;cursor:pointer;
  background:${p=>p.color};border:2px solid white;
`;

const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

const formatPhone = (value) => {
  let numbers = value.replace(/\D/g, "").slice(0,11);

  if(numbers.length <= 2) return numbers;

  if(numbers.length <= 6)
    return `(${numbers.slice(0,2)}) ${numbers.slice(2)}`;

  if(numbers.length === 10)
    return `(${numbers.slice(0,2)}) ${numbers.slice(2,6)}-${numbers.slice(6)}`; // FIXO

  if(numbers.length === 11)
    return `(${numbers.slice(0,2)}) ${numbers.slice(2,7)}-${numbers.slice(7)}`; // CELULAR

  return `(${numbers.slice(0,2)}) ${numbers.slice(2)}`;
};

function UI(){
  const dispatch=useDispatch();
  const {contacts,lists,theme}=useSelector(s=>s.app);

  const [modal,setModal]=useState(null);
  const [listModal,setListModal]=useState(null);
  const [showPicker,setShowPicker]=useState(false);
  const [error,setError]=useState("");

  const saveContact=()=>{
    if(!modal.name) return setError("Nome obrigatório");
    if(!modal.email || !validateEmail(modal.email)) return setError("Email inválido");

    const numbers = modal.phone?.replace(/\D/g,"");
    if(!numbers || (numbers.length !== 10 && numbers.length !== 11))
    return setError("Telefone inválido");

    const payload = {
    ...modal,
    listId: modal.listId ? Number(modal.listId) : null
    };

    if(modal.id) dispatch(editContact(payload));
    else dispatch(addContact({...payload,id:Date.now()}));

    setModal(null);
    setError("");
  };

  const saveList=()=>{
    if(!listModal.name) return alert("Nome da lista obrigatório");

    if(listModal.id) dispatch(editList(listModal));
    else dispatch(addList({...listModal,id:Date.now(),open:true}));

    setListModal(null);
    setShowPicker(false);
  };

  const preset = ["#3b82f6","#ef4444","#22c55e","#eab308","#a855f7","#14b8a6","#f97316","#000000"];

  return(
  <ThemeProvider theme={theme==='light'?light:dark}>
  <Global/>
  <Layout>

  <Sidebar>
    <h3>Listas</h3>

    {lists.map(l=>{
    const filtered=contacts.filter(c=>c.listId===l.id);
    return(
      <div key={l.id}>

      <ListBox color={l.color}>
        <span onClick={()=>setListModal(l)}>{l.name}</span>
        <span onClick={()=>dispatch(toggleList(l.id))}>{l.open?'▼':'▶'}</span>
      </ListBox>

      {l.open && filtered.map(c=>(
        <ContactItem key={c.id} onClick={()=>setModal(c)}>
        {c.name}
        </ContactItem>
      ))}

      </div>
    );
    })}

    <Button onClick={()=>setListModal({name:"",color:"#3b82f6"})}>+ Nova lista</Button>
  </Sidebar>

  <Main>
    <div style={{display:'flex',justifyContent:'space-between'}}>
    <h2>Contatos</h2>
    <Button onClick={()=>dispatch(toggleTheme())}>
      {theme==='light'?'☀️ Claro':'🌙 Escuro'}
    </Button>
    </div>

    <Button onClick={()=>setModal({})}>+ Novo contato</Button>

    <HeaderRow>
    <div>Nome</div><div>Email</div><div>Telefone</div><div>Lista</div><div>Ações</div>
    </HeaderRow>

    {contacts.map(c=>{
    const listName=lists.find(l=>l.id===c.listId)?.name;
    return(
      <Row key={c.id}>
      <div>{c.name}</div>
      <div>{c.email}</div>
      <div>{c.phone}</div>
      <div>{listName||""}</div>
      <div style={{display:'flex',gap:8,justifyContent:'center'}}>
        <Button onClick={()=>setModal(c)}>Editar</Button>
        <Button onClick={()=>dispatch(removeContact(c.id))}>X</Button>
      </div>
      </Row>
    );
    })}
  </Main>

  {modal && (
    <ModalBg>
    <Modal>
      <h3>{modal.id?'Editar':'Novo'} contato</h3>

      <Input placeholder="Nome" value={modal.name||""}
      onChange={e=>setModal({...modal,name:e.target.value})}/>

      <Input placeholder="email@gmail.com" value={modal.email||""}
      onChange={e=>setModal({...modal,email:e.target.value})}/>

      <Input placeholder="(99) 99999-9999" value={modal.phone||""}
      onChange={e=>setModal({...modal,phone:formatPhone(e.target.value)})}/>

      <Select value={modal.listId||""}
      onChange={e=>setModal({...modal,listId:e.target.value})}>
      <option value="">Sem lista</option>
      {lists.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
      </Select>

      {error && <p style={{color:'red'}}>{error}</p>}

      <ButtonRow>
      <Button onClick={()=>setModal(null)}>Cancelar</Button>
      <Button onClick={saveContact}>Salvar</Button>
      </ButtonRow>
    </Modal>
    </ModalBg>
  )}

  {/* MODAL LISTA */}
  {listModal && (
    <ModalBg>
    <Modal>
      <h3>{listModal.id?'Editar':'Nova'} lista</h3>

      <RowFlex>
      <Input value={listModal.name}
        onChange={e=>setListModal({...listModal,name:e.target.value})}/>

      <ColorPreview color={listModal.color}
        onClick={()=>setShowPicker(!showPicker)} />
      </RowFlex>

      {showPicker && (
      <ColorModal>
        <PresetColors>
        {preset.map(c=>(
          <ColorDot key={c} color={c}
          onClick={()=>setListModal({...listModal,color:c})}/>
        ))}
        </PresetColors>

        <HexColorPicker
        color={listModal.color}
        onChange={color=>setListModal({...listModal,color})}
        />
      </ColorModal>
      )}

      <ButtonRow>
      <Button onClick={saveList}>Salvar</Button>

      {listModal.id && (
        <Button onClick={()=>{
        dispatch(removeList(listModal.id));
        setListModal(null);
        }}>Excluir</Button>
      )}

      <Button onClick={()=>setListModal(null)}>Cancelar</Button>
      </ButtonRow>
    </Modal>
    </ModalBg>
  )}

  </Layout>
  </ThemeProvider>
  );
  }

  export default function App(){
  return(
    <Provider store={store}>
    <UI/>
    </Provider>
  );
}
