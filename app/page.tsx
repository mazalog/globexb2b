"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  Globe2, 
  Bus, 
  Hotel, 
  Users, 
  Palmtree, 
  CheckCircle2,
  Sparkles,
  MonitorSmartphone
} from 'lucide-react';

const services = [
  { id: 'paquetes', label: 'Paquetes Turísticos', icon: Palmtree },
  { id: 'tarifas_hoteles', label: 'Tarifas Competitivas de Hoteles', icon: Hotel },
  { id: 'excursiones', label: 'Excursiones Internacionales', icon: Globe2 },
  { id: 'hoteleria_int', label: 'Hotelería Internacional', icon: Building2 },
  { id: 'traslados', label: 'Traslados Terrestres', icon: Bus },
  { id: 'grupos', label: 'Cotizaciones de Grupos Grandes', icon: Users },
  { id: 'digitalizacion', label: 'Digitalización', icon: MonitorSmartphone },
];

export default function Home() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<'form' | 'history'>('form');
  const [historyData, setHistoryData] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    agencyName: '',
    contactName: '',
    email: '',
    phone: '',
    location: '',
    interests: [] as string[],
    additionalComments: ''
  });

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('b2b_agency_history') || '[]');
    setHistoryData(history);
  }, [currentTab, isSubmitted]);

  useEffect(() => {
    const savedDraft = localStorage.getItem('b2b_agency_draft');
    if (savedDraft) {
      try {
        setFormData(JSON.parse(savedDraft));
      } catch (e) {
        console.error("Error loading draft", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('b2b_agency_draft', JSON.stringify(formData));
  }, [formData]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleCheckboxChange = useCallback((serviceId: string) => {
    setFormData(prev => {
      const currentInterests = [...prev.interests];
      if (currentInterests.includes(serviceId)) {
        return { ...prev, interests: currentInterests.filter(id => id !== serviceId) };
      } else {
        return { ...prev, interests: [...currentInterests, serviceId] };
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    
    try {
      // Limpiamos el teléfono para enviarlo a la API de WhatsApp
      let phoneDigits = formData.phone.replace(/\D/g, '');
      if (phoneDigits.startsWith('58') && phoneDigits.length > 10) {
        phoneDigits = phoneDigits.substring(2);
      } else if (phoneDigits.startsWith('0')) {
        phoneDigits = phoneDigits.substring(1);
      }

      // Enviar el mensaje de WhatsApp a través de la API
      const whatsappMessage = `¡Hola, ${formData.contactName}! 👋\n\nGracias por registrar a su agencia *${formData.agencyName}* en nuestra rueda de negocios. Pronto un asesor comercial mayorista se pondrá en contacto para enviarles nuestras mejores tarifas y beneficios B2B.\n\nServicios seleccionados: ${formData.interests.join(", ")}\nUbicación: ${formData.location}\nEmail: ${formData.email}\nComentarios: ${formData.additionalComments}\n\n¡Un saludo y seguimos en contacto!`;

      try {
        await fetch('https://bot.vopstreaming.com/api/send-message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: phoneDigits,
            body: whatsappMessage
          })
        });
      } catch (waError) {
        console.error("No se pudo enviar el mensaje de WhatsApp:", waError);
      }
      
      // Almacenar en histórico local
      const history = JSON.parse(localStorage.getItem('b2b_agency_history') || '[]');
      history.push({
        ...formData,
        submittedAt: new Date().toISOString()
      });
      localStorage.setItem('b2b_agency_history', JSON.stringify(history));
      localStorage.removeItem('b2b_agency_draft');

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (error) {
      console.error("Error procesando el registro:", error);
      setIsSubmitting(false);
      setErrorMessage(error instanceof Error ? error.message : "Hubo un error al guardar. Por favor intenta de nuevo.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Traditional Top Navbar */}
      <nav className="w-full bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              <span className="font-bold text-xl text-slate-800 tracking-tight">VOP B2B</span>
            </div>
            <div className="flex space-x-1 sm:space-x-4">
              <button 
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentTab('form');
                }}
                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === 'form' && !isSubmitted ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                Nuevo Registro
              </button>
              <button 
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentTab('history');
                }}
                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${currentTab === 'history' && !isSubmitted ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                Histórico
                <span className="ml-2 bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs font-bold">{historyData.length}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-12 px-4 sm:px-6 lg:px-8 flex justify-center">
        <div className="max-w-4xl w-full">
          {isSubmitted ? (
            <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full mx-auto text-center space-y-6 transform transition-all">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800">¡Registro Exitoso!</h2>
              <p className="text-slate-600 text-lg">
                Gracias por conectar con nosotros. Pronto un asesor comercial mayorista se pondrá en contacto con ustedes.
              </p>
              <button 
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentTab('form');
                  setFormData({ agencyName: '', contactName: '', email: '', phone: '', location: '', interests: [], additionalComments: '' });
                }}
                className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
              >
                Registrar nueva agencia
              </button>
            </div>
          ) : currentTab === 'history' ? (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-8 sm:p-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Agencias Registradas (Histórico Local)</h2>
            {historyData.length === 0 ? (
              <p className="text-slate-500 text-center py-8">Aún no hay agencias registradas en este dispositivo.</p>
            ) : (
              <div className="space-y-4">
                {historyData.slice().reverse().map((agency, index) => (
                  <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-800">{agency.agencyName}</h4>
                      <p className="text-sm text-slate-600">{agency.contactName} • {agency.phone}</p>
                      <p className="text-xs text-slate-500 mt-1">{new Date(agency.submittedAt).toLocaleString()}</p>
                    </div>
                    <div className="mt-3 sm:mt-0 flex flex-wrap gap-2 sm:justify-end max-w-xs">
                       {agency.interests && agency.interests.map((i: string) => (
                         <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-lg whitespace-nowrap">{
                           services.find(s => s.id === i)?.label || i
                         }</span>
                       ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Encabezado del Formulario */}
            <div className="text-center mb-10">
              <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Potencia tu Agencia con Nuestro Respaldo Mayorista
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Accede a tarifas exclusivas, traslados, hotelería y manejo de grupos. Déjanos tus datos para conocer cómo podemos ayudarlos a incrementar sus ventas.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800 border-b pb-3 border-slate-100">
                  Información de la Agencia
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre de la Agencia *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="h-5 w-5 text-slate-400" />
                      </div>
                      <input type="text" name="agencyName" required value={formData.agencyName} onChange={handleInputChange}
                        className="pl-10 block w-full rounded-xl border-slate-200 bg-slate-50 border py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                        placeholder="Viajes Fantásticos S.A."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Persona de Contacto *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-slate-400" />
                      </div>
                      <input type="text" name="contactName" required value={formData.contactName} onChange={handleInputChange}
                        className="pl-10 block w-full rounded-xl border-slate-200 bg-slate-50 border py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                        placeholder="Nombre y Apellido"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input type="email" name="email" required value={formData.email} onChange={handleInputChange}
                        className="pl-10 block w-full rounded-xl border-slate-200 bg-slate-50 border py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                        placeholder="contacto@agencia.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono / WhatsApp *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone className="h-5 w-5 text-slate-400" />
                        </div>
                        <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange}
                          className="pl-10 block w-full rounded-xl border-slate-200 bg-slate-50 border py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                          placeholder="+00 000 0000"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">País / Ciudad *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-slate-400" />
                        </div>
                        <input type="text" name="location" required value={formData.location} onChange={handleInputChange}
                          className="pl-10 block w-full rounded-xl border-slate-200 bg-slate-50 border py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                          placeholder="Ej. Bogotá, Colombia"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800 border-b pb-3 border-slate-100">
                  ¿En qué podemos potenciarles?
                </h3>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Seleccione los servicios de interés:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {services.map((service) => {
                      const Icon = service.icon;
                      const isSelected = formData.interests.includes(service.id);
                      return (
                        <div 
                          key={service.id}
                          onClick={() => handleCheckboxChange(service.id)}
                          className={`cursor-pointer rounded-xl border p-3 flex items-center space-x-3 transition-all duration-200 ${
                            isSelected 
                              ? 'border-blue-500 bg-blue-50 shadow-sm' 
                              : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className={`text-sm font-medium ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                            {service.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ¿Cómo más podemos ayudar a su agencia a crecer? (Opcional)
                  </label>
                  <textarea 
                    name="additionalComments" 
                    rows={3} 
                    value={formData.additionalComments} 
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border-slate-200 bg-slate-50 border p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
                    placeholder="Ej. Buscamos cupos aéreos regulares, necesitamos mejoras de crédito..."
                  />
                </div>
              </div>

            </div>

            <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500 text-center sm:text-left">
                Esta solicitud se procesará mediante nuestra API de WhatsApp oficial de forma instantánea.
              </p>
              <div className="flex flex-col items-center sm:items-end w-full sm:w-auto">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Procesando...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      Enviar Información Mayorista
                      <Send className="ml-2 -mr-1 h-5 w-5" />
                    </span>
                  )}
                </button>
                {errorMessage && (
                  <p className="text-red-500 text-sm mt-3 font-medium text-center sm:text-right">
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>
        </>
        )}
        </div>
      </main>
    </div>
  );
}
