import React from 'react';
import { 
  Home, Compass, Heart, MessageSquare, Bell, User, ShoppingBag, Plane, CreditCard, 
  Settings, HelpCircle, ChevronLeft, MapPin, CloudRain, Search, Mic, Accessibility,
  ShoppingCart, ArrowRight, Store, Ship, AlertTriangle, TrendingUp, Bot, Send, Utensils,
  Wrench, Zap, Briefcase, Calendar, Music, Landmark, Bus, HeartPulse, GraduationCap, 
  Users, Building, Search as SearchIcon, CloudSun, CheckCircle2
} from 'lucide-react';
import './index.css';

import storyArtesanias from './assets/story_artesanias.jpg';
import storySabores from './assets/story_sabores.jpg';
import storyModa from './assets/story_moda.jpg';
import storyTurismo from './assets/story_turismo.jpg';
import storyMusica from './assets/story_musica.jpg';
import storyEmprendedores from './assets/story_emprendedores.jpg';
import storyRio from './assets/story_rio.jpg';

const stories = [
  { title: 'Artesanías del Chocó', img: storyArtesanias },
  { title: 'Sabores del Pacífico', img: storySabores },
  { title: 'Moda Afro Chocoana', img: storyModa },
  { title: 'Turismo de Naturaleza', img: storyTurismo },
  { title: 'Música y Tradición', img: storyMusica },
  { title: 'Emprendedores Locales', img: storyEmprendedores },
  { title: 'Vive el Río Atrato', img: storyRio }
];

function App() {
  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-circle">C</div>
          <div style={{ flexGrow: 1 }}>
            <h2 className="text-headline-sm" style={{ letterSpacing: '0.5px' }}>CHOCÓ PLAZA</h2>
          </div>
        </div>

        <nav className="nav-menu">
          <button className="nav-item active"><Home size={20} /> <span className="text-label-lg">Inicio</span></button>
          <button className="nav-item"><Compass size={20} /> <span className="text-label-lg">Explorar</span></button>
          <button className="nav-item"><Heart size={20} /> <span className="text-label-lg">Favoritos</span></button>
          <button className="nav-item"><MessageSquare size={20} /> <span className="text-label-lg">Mensajes</span> <span className="badge">5</span></button>
          <button className="nav-item"><Bell size={20} /> <span className="text-label-lg">Notificaciones</span> <span className="badge">12</span></button>
          <button className="nav-item"><User size={20} /> <span className="text-label-lg">Mi cuenta</span></button>
          <button className="nav-item"><ShoppingBag size={20} /> <span className="text-label-lg">Mis pedidos</span></button>
          <button className="nav-item"><Plane size={20} /> <span className="text-label-lg">Mis viajes</span></button>
          <button className="nav-item"><CreditCard size={20} /> <span className="text-label-lg">Mis pagos</span></button>
          <button className="nav-item"><Settings size={20} /> <span className="text-label-lg">Configuración</span></button>
          <button className="nav-item"><HelpCircle size={20} /> <span className="text-label-lg">Ayuda</span></button>
        </nav>

        <div className="pro-banner">
          <div className="logo-circle" style={{ width: 28, height: 28, fontSize: 14, flexShrink: 0, background: 'linear-gradient(135deg, var(--primary), var(--tertiary))', boxShadow: 'none' }}>C</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h5 className="text-label-lg">Chocó Plaza</h5>
              <span className="pro-badge">PRO</span>
            </div>
            <p className="text-label-md">Para negocios</p>
          </div>
        </div>
        <button className="pro-btn">Ir al panel</button>

        <div className="user-profile-sidebar">
          <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&h=150&fit=crop" alt="Isabel Mena" />
          <div className="user-info">
            <div className="name text-label-lg">Isabel Mena</div>
            <div className="role text-label-md">Emprendedora</div>
          </div>
          <ChevronLeft size={18} color="var(--text-muted)" style={{transform: 'rotate(180deg)'}} />
        </div>

        <div className="collapse-menu">
          <ChevronLeft size={18} /> <span className="text-label-lg">Ocultar menú</span>
        </div>
      </aside>

      {/* Main Wrapper */}
      <main className="main-wrapper">
        {/* Top Header */}
        <header className="top-header">
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div className="location-selector">
              <MapPin size={18} color="var(--primary)" />
              <span className="text-label-lg">Quibdó</span>
              <ChevronLeft size={16} style={{transform: 'rotate(270deg)', marginLeft: 4}} />
            </div>

            <div className="weather-widget">
              <CloudRain size={20} color="var(--text-secondary)" />
              <span className="text-label-lg">27°C</span> <span className="text-body-md">- Lluvias dispersas</span>
            </div>

            <div className="search-bar">
              <SearchIcon size={20} color="var(--text-muted)" />
              <input type="text" placeholder="¿Qué necesitas hoy?" className="text-body-md" />
            </div>
            
            <div className="voice-search">
              <div className="icon-bg"><Mic size={18} color="white" /></div>
              <div className="texts">
                <p className="text-label-md" style={{color: 'white'}}>Habla con Chocó Plaza</p>
                <span className="text-label-sm" style={{color: 'rgba(255,255,255,0.9)', textTransform: 'none'}}>Busca por voz, texto o imagen</span>
              </div>
            </div>
          </div>

          <div className="header-actions">
            <div className="accessibility-btn">
              <Accessibility size={20} />
              <span className="text-label-lg">Modo accesible</span>
            </div>
            <div className="action-icon"><ShoppingCart size={22} /></div>
            <div className="action-icon"><Heart size={22} /></div>
            <div className="action-icon">
              <Bell size={22} />
              <span className="badge">12</span>
            </div>
          </div>
        </header>

        {/* Main Content Scrollable Area */}
        <div className="main-content">
          
          <div className="hero-banner">
            <img src="https://images.unsplash.com/photo-1518182170546-076616fdacaf?w=1200&h=400&fit=crop" alt="Choco Landscape" />
            <div className="hero-overlay">
              <h2 className="text-headline-xl">¡Buenos días, Isabel!</h2>
              <h3 className="text-headline-lg">Quibdó, corazón del Chocó</h3>
              <p className="text-body-lg">Hoy es un buen día para descubrir nuevas oportunidades en nuestra tierra.</p>
              <button className="btn-primary"><span className="text-label-lg">Explorar más</span> <ArrowRight size={18} /></button>
            </div>
          </div>

          <div className="pulse-bar">
            <div className="pulse-title text-label-md">
              <div className="dot"></div>
              EL PULSO DEL TERRITORIO - EN VIVO
            </div>
            <div className="pulse-item">
              <div className="icon-box" style={{background: 'rgba(0, 176, 116, 0.1)', color: 'var(--primary)'}}><Store size={24} /></div>
              <div className="text">
                <h4 className="text-label-lg" style={{color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6}}>186 <span className="text-label-md" style={{color: 'var(--text-primary)'}}>negocios abiertos</span></h4>
                <p className="text-body-sm">De 1.248 registrados</p>
              </div>
            </div>
            <div className="pulse-item">
              <div className="icon-box" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Plane size={24} /></div>
              <div className="text">
                <h4 className="text-label-lg">Vuelos operando</h4>
                <p className="text-body-sm">Operación normal</p>
              </div>
            </div>
            <div className="pulse-item">
              <div className="icon-box" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Ship size={24} /></div>
              <div className="text">
                <h4 className="text-label-lg">Rutas fluviales normales</h4>
                <p className="text-body-sm">Navegación sin novedades</p>
              </div>
            </div>
            <div className="pulse-item" style={{ cursor: 'pointer' }}>
              <AlertTriangle size={24} color="var(--danger)" />
              <div className="text">
                <h4 className="text-label-lg" style={{color: 'var(--danger)'}}>2 alertas oficiales</h4>
                <p className="text-body-sm">Consulta recomendaciones</p>
              </div>
              <ChevronLeft size={20} style={{transform: 'rotate(180deg)', color: 'var(--text-muted)'}} />
            </div>
          </div>

          <div className="section-header">
            <h3 className="text-headline-md">Historias</h3>
          </div>
          <div className="stories-container">
            {stories.map((story, i) => (
              <div className="story-item" key={i}>
                <div className="story-avatar">
                  <img src={story.img} alt={story.title} />
                </div>
                <span className="text-label-md">{story.title}</span>
              </div>
            ))}
          </div>

          <div className="categories-grid">
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><ShoppingCart size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Market</h4><p className="text-body-sm">Compra productos locales</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)'}}><Utensils size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Food</h4><p className="text-body-sm">Restaurantes y domicilios</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Plane size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Travel</h4><p className="text-body-sm">Vuelos, hoteles y exp.</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(71, 85, 105, 0.1)', color: 'var(--text-secondary)'}}><Wrench size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Services</h4><p className="text-body-sm">Servicios para tu hogar</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(0, 176, 116, 0.1)', color: 'var(--primary)'}}><Zap size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Express</h4><p className="text-body-sm">Envíos rápidos y seguros</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(245, 158, 11, 0.12)', color: 'var(--tertiary)'}}><Briefcase size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Jobs</h4><p className="text-body-sm">Encuentra trabajo</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Calendar size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Events</h4><p className="text-body-sm">Eventos y actividades</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)'}}><Music size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Culture</h4><p className="text-body-sm">Nuestra cultura y raíces</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Landmark size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Institutions</h4><p className="text-body-sm">Trámites y servicios</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><Bus size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Mobility</h4><p className="text-body-sm">Movilidad aérea y fluvial</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(0, 176, 116, 0.1)', color: 'var(--primary)'}}><HeartPulse size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Health</h4><p className="text-body-sm">Salud y bienestar</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><GraduationCap size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Education</h4><p className="text-body-sm">Cursos y capacitaciones</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(245, 158, 11, 0.12)', color: 'var(--tertiary)'}}><Users size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Community</h4><p className="text-body-sm">Grupos locales</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(71, 85, 105, 0.1)', color: 'var(--text-secondary)'}}><CreditCard size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Pay</h4><p className="text-body-sm">Paga servicios y recarga</p></div>
            </div>
            <div className="category-card">
              <div className="icon-wrap" style={{background: 'rgba(8, 47, 47, 0.1)', color: 'var(--secondary)'}}><Building size={24}/></div>
              <div className="info"><h4 className="text-label-lg">Business</h4><p className="text-body-sm">Soluciones para negocio</p></div>
            </div>
          </div>

          <div className="two-cols">
            <div>
              <div className="section-header">
                <h3 className="text-headline-md">Promociones del día</h3>
                <a href="#" className="text-label-lg">Ver todas</a>
              </div>
              <div className="promo-cards">
                <div className="promo-card">
                  <div className="promo-img-wrap">
                    <div className="promo-badge text-label-sm">-20%</div>
                    <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop" alt="Encocados" />
                  </div>
                  <div className="promo-info">
                    <h4 className="text-label-lg">Encocados del Pacífico</h4>
                    <p className="text-body-sm" style={{display: 'flex', alignItems: 'center', gap: 4}}>
                       <CheckCircle2 size={12} color="var(--tertiary)" /> Restaurante La Perla
                    </p>
                    <div className="promo-price">
                      <span className="current">$24.000</span>
                      <span className="old">$30.000</span>
                    </div>
                  </div>
                </div>
                <div className="promo-card">
                  <div className="promo-img-wrap">
                    <div className="promo-badge text-label-sm">-15%</div>
                    <img src="https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&h=300&fit=crop" alt="Bolso" />
                  </div>
                  <div className="promo-info">
                    <h4 className="text-label-lg">Bolso en Chaquira</h4>
                    <p className="text-body-sm" style={{display: 'flex', alignItems: 'center', gap: 4}}>
                       <CheckCircle2 size={12} color="var(--tertiary)" /> Artesanías Vivó
                    </p>
                    <div className="promo-price">
                      <span className="current">$85.000</span>
                      <span className="old">$100.000</span>
                    </div>
                  </div>
                </div>
                <div className="promo-card">
                  <div className="promo-img-wrap">
                    <div className="promo-badge text-label-sm">-10%</div>
                    <img src="https://images.unsplash.com/photo-1416879598555-0810d7a04fc9?w=400&h=300&fit=crop" alt="Planta" />
                  </div>
                  <div className="promo-info">
                    <h4 className="text-label-lg">Planta Decorativa</h4>
                    <p className="text-body-sm" style={{display: 'flex', alignItems: 'center', gap: 4}}>
                       <CheckCircle2 size={12} color="var(--tertiary)" /> Vivero del Andágueda
                    </p>
                    <div className="promo-price">
                      <span className="current">$18.000</span>
                      <span className="old">$20.000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="section-header">
                <h3 className="text-headline-md">Oportunidades para ti</h3>
                <a href="#" className="text-label-lg">Ver todas</a>
              </div>
              <div className="opp-cards">
                <div className="opp-card">
                  <div className="icon-wrap"><TrendingUp size={28}/></div>
                  <div className="info">
                    <h4 className="text-label-lg">Fondo Emprender Chocó</h4>
                    <p className="text-body-sm">Accede a financiamiento para tu negocio</p>
                  </div>
                </div>
                <div className="opp-card">
                  <div className="icon-wrap" style={{background: 'rgba(2, 132, 199, 0.1)', color: 'var(--info)'}}><GraduationCap size={28}/></div>
                  <div className="info">
                    <h4 className="text-label-lg">Curso de marketing digital</h4>
                    <p className="text-body-sm">Gratis - Formación fluvial</p>
                  </div>
                </div>
                <div className="opp-card">
                  <div className="icon-wrap" style={{background: 'rgba(245, 158, 11, 0.12)', color: 'var(--tertiary)'}}><Zap size={28}/></div>
                  <div className="info">
                    <h4 className="text-label-lg">Convocatoria para emprendimientos</h4>
                    <p className="text-body-sm">Participa y haz crecer tu idea</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="dashboard-section">
            <div className="dash-header">
              <h3 className="text-headline-md">Resumen del día en Quibdó</h3>
              <div className="dash-weather">
                <CloudSun size={20} color="var(--primary)" />
                <div>
                  <div className="text-label-lg">27°C</div>
                  <div className="text-label-md" style={{color: 'var(--text-secondary)'}}>Lluvias dispersas</div>
                </div>
              </div>
            </div>
            
            <div className="dash-stats-row">
              <div className="stat-box">
                <span className="label text-label-md">Pedidos entregados hoy</span>
                <div className="val-row">
                  <span className="val">1.248</span>
                  <span className="trend text-label-md">↑ 18%</span>
                </div>
              </div>
              <div className="stat-box">
                <span className="label text-label-md">Negocios activos</span>
                <div className="val-row">
                  <span className="val">1.356</span>
                  <span className="trend text-label-md">↑ 12%</span>
                </div>
              </div>
              <div className="stat-box">
                <span className="label text-label-md">Usuarios conectados</span>
                <div className="val-row">
                  <span className="val">8.764</span>
                  <span className="trend text-label-md">↑ 21%</span>
                </div>
              </div>
              <div className="stat-box">
                <span className="label text-label-md">Transacciones hoy</span>
                <div className="val-row">
                  <span className="val">$320.5M</span>
                  <span className="trend text-label-md">↑ 15%</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Floating AI Widget */}
        <div className="choco-ia-widget">
          <div className="choco-ia-bot"><Bot size={36} /></div>
          <div className="choco-ia-content">
            <h4 className="text-label-lg">Chocó IA</h4>
            <p className="text-body-md">Hola, Isabel. ¿En qué puedo ayudarte?</p>
            <div className="choco-ia-actions">
              <button className="ia-action-btn"><Search size={16}/> <span className="text-label-md">Buscar un vuelo</span></button>
              <button className="ia-action-btn"><Store size={16}/> <span className="text-label-md">Promocionar mi negocio</span></button>
              <button className="ia-action-btn"><Landmark size={16}/> <span className="text-label-md">Hacer un trámite</span></button>
              <button className="ia-action-btn"><AlertTriangle size={16}/> <span className="text-label-md">Ver alertas</span></button>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
