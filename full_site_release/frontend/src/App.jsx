import React, { useEffect, useState } from 'react';

const defaultProducts = [
  { id: 'p-1', title: 'Свежий Лепесток — Кола', price: '49', qty: 50, image: '/static/6873440802.jpg', description: 'Освежающие пластинки со вкусом колы.' }
];

export default function App() {
  const [products, setProducts] = useState(defaultProducts);
  const [cart, setCart] = useState([]);
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [apt, setApt] = useState('');

  function addToCart(id) {
    setCart(prev => [...prev, { productId: id, qty: 1 }]);
  }

  async function placeOrder() {
    if (!phone || !street || !apt) { alert('Заполните поля'); return; }
    const order = { id: 'o-'+Date.now(), customer: { phone, street, apartment: apt }, items: cart, createdAt: Date.now() };
    // send to backend
    try {
      await fetch('/api/sendOrderEmail', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ order }) });
      alert('Заказ отправлен. Оплата переводом на 89080201966');
      setCart([]);
      setPhone(''); setStreet(''); setApt('');
    } catch (e) {
      alert('Ошибка отправки');
    }
  }

  return (
    <div style={{padding:20,fontFamily:'Arial, sans-serif'}}>
      <h1>Магазин «Свежий Лепесток»</h1>
      <div style={{display:'flex',gap:20}}>
        {products.map(p=>(
          <div key={p.id} style={{border:'1px solid #ddd',padding:10,width:220}}>
            <img src={p.image} style={{width:'100%',height:150,objectFit:'contain'}} alt=''/>
            <h3>{p.title}</h3>
            <p>{p.price}₽ — осталось {p.qty}</p>
            <button onClick={()=>addToCart(p.id)}>В корзину</button>
          </div>
        ))}
      </div>

      <h2 style={{marginTop:20}}>Оформить заказ</h2>
      <div style={{maxWidth:400}}>
        <input placeholder='Телефон' value={phone} onChange={e=>setPhone(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}}/>
        <input placeholder='Улица' value={street} onChange={e=>setStreet(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}}/>
        <input placeholder='Квартира' value={apt} onChange={e=>setApt(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}}/>
        <div style={{marginTop:10}}>
          <button onClick={placeOrder}>Заказать (оплата переводом на 89080201966)</button>
        </div>
      </div>
    </div>
  );
}
