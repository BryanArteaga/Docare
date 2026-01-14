const CAMPOS_COMUNES = [
  {
    id: 'calorias',
    etiqueta: 'Calorías Consumidas',
    unidad: 'kcal',
    min: 0,
    max: 10000,
  },
  {
    id: 'tiempoEjercicio',
    etiqueta: 'Tiempo de Ejercicio (min)',
    unidad: 'min',
    min: 0,
    max: 300,
  },
  {
    id: 'animo',
    etiqueta: 'Estado de Ánimo',
    tipo: 'select',
    opciones: ['Bueno', 'Regular', 'Malo'],
  },
];

export const ENFERMEDADES = {
  COLESTEROL: {
    id: 'colesterol',
    nombre: 'Colesterol',
    color: '#f6953bff',
    colorOscuro: '#af561eff',
    colorClaro: '#fff7efff',
    icono: '🧡',
    iconoImagen: require('../../assets/icons/colesterol.png'),
    descripcion: 'Mantén tu colesterol bajo control',
    consejos: [
      'Reduce grasas saturadas',
      'Aumenta ejercicio moderado',
      'Evita alimentos fritos',
      'Consume pescado rico en Omega-3',
    ],
    campos: [
      { id: 'total', etiqueta: 'Colesterol Total (mg/dL)', unidad: 'mg/dL', min: 0, max: 400 },
      { id: 'ldl', etiqueta: 'LDL (mg/dL)', unidad: 'mg/dL', min: 0, max: 400 },
      { id: 'hdl', etiqueta: 'HDL (mg/dL)', unidad: 'mg/dL', min: 0, max: 100 },
      ...CAMPOS_COMUNES,
    ],
    umbrales: {
      bien: { max: 200, color: '#10B981' },
      advertencia: { max: 240, color: '#F59E0B' },
      peligro: { max: 500, color: '#EF4444' },
    },
  },

  SOBREPESO: {
    id: 'sobrepeso',
    nombre: 'Sobrepeso',
    color: '#16cbf9ff',
    colorOscuro: '#0e5792ff',
    colorClaro: '#FFF7ED',
    icono: '💙',
    iconoImagen: require('../../assets/icons/obesidad.png'),
    descripcion: 'Controla tu peso de forma saludable',
    consejos: [
      'Realiza actividad física diaria',
      'Mantén una dieta balanceada',
      'Bebe mucha agua',
      'Duerme 7-8 horas diarias',
    ],
    campos: [
      { id: 'peso', etiqueta: 'Peso (kg)', unidad: 'kg', min: 20, max: 300 },
      { id: 'imc', etiqueta: 'IMC', unidad: '', min: 10, max: 60 },
      ...CAMPOS_COMUNES,
    ],
    umbrales: {
      bien: { max: 24.9, color: '#10B981' },
      advertencia: { max: 29.9, color: '#F59E0B' },
      peligro: { max: 100, color: '#EF4444' },
    },
  },

  HIPERTENSION: {
    id: 'hipertension',
    nombre: 'Hipertensión',
    color: '#EF4444',
    colorOscuro: '#7F1D1D',
    colorClaro: '#FEF2F2',
    icono: '❤️',
    iconoImagen: require('../../assets/icons/hipertension.png'),
    descripcion: 'Controla tu presión arterial',
    consejos: [
      'Reduce la ingesta de sodio',
      'Practica técnicas de relajación',
      'Realiza ejercicio regular',
      'Evita el estrés excesivo',
    ],
    campos: [
      { id: 'sistolica', etiqueta: 'Sistólica (mmHg)', unidad: 'mmHg', min: 60, max: 250 },
      { id: 'diastolica', etiqueta: 'Diastólica (mmHg)', unidad: 'mmHg', min: 40, max: 150 },
      ...CAMPOS_COMUNES,
    ],
    umbrales: {
      bien: { max: 120, color: '#10B981' },
      advertencia: { max: 139, color: '#F59E0B' },
      peligro: { max: 500, color: '#EF4444' },
    },
  },

  DIABETES: {
    id: 'diabetes',
    nombre: 'Diabetes',
    color: '#e4c633ff',
    colorOscuro: '#af9c0bff',
    colorClaro: '#FAF5FF',
    icono: '💛',
    iconoImagen: require('../../assets/icons/diabetes.png'),
    descripcion: 'Monitorea tu glucosa regularmente',
    consejos: [
      'Controla la ingesta de azúcares',
      'Come carbohidratos complejos',
      'Realiza pruebas de glucosa',
      'Mantén un horario de comidas',
    ],
    campos: [
      { id: 'glucosa', etiqueta: 'Glucosa en Sangre (mg/dL)', unidad: 'mg/dL', min: 40, max: 600 },
      ...CAMPOS_COMUNES,
    ],
    umbrales: {
      bien: { max: 100, color: '#10B981' },
      advertencia: { max: 126, color: '#F59E0B' },
      peligro: { max: 1000, color: '#EF4444' },
    },
  },
};

export const EJERCICIOS = {
  COLESTEROL: [
    { id: 1, nombre: 'Caminar', duracion: '30 min', intensidad: 'Moderado', repeticiones: 'Diario', icono: require('../../assets/ejercicios/ejercicio_caminar.png') },
    { id: 2, nombre: 'Nadar', duracion: '45 min', intensidad: 'Moderado-Alto', repeticiones: '3x semana', icono: require('../../assets/ejercicios/ejercicio_natacion.png') },
    { id: 3, nombre: 'Flexiones apoyados', duracion: '40 min', intensidad: 'Moderado', repeticiones: '4x semana', icono: require('../../assets/ejercicios/ejercicio_flexionesrodillas.jpg') },
    { id: 4, nombre: 'Trote ligero', duracion: '30 min', intensidad: 'Moderado-Alto', repeticiones: '3x semana', icono: require('../../assets/ejercicios/ejercicio_caminar.png') },
  ],

  SOBREPESO: [
    { id: 1, nombre: 'Sentadillas', duracion: '3 series', intensidad: 'Alto', repeticiones: '15 reps', icono: require('../../assets/ejercicios/ejercicio_sentadilla.png') },
    { id: 2, nombre: 'Flexiones en pared', duracion: '3 series', intensidad: 'Alto', repeticiones: '10 reps', icono: require('../../assets/ejercicios/ejercicio_flexiones.jpg') },
    { id: 3, nombre: 'Burpees', duracion: '3 series', intensidad: 'Muy Alto', repeticiones: '12 reps', icono: null },
    { id: 4, nombre: 'Saltar cuerda', duracion: '15 min', intensidad: 'Alto', repeticiones: 'Diario', icono: null },
    { id: 5, nombre: 'HIIT', duracion: '20 min', intensidad: 'Muy Alto', repeticiones: '3x semana', icono: null },
  ],

  HIPERTENSION: [
    { id: 1, nombre: 'Yoga', duracion: '45 min', intensidad: 'Bajo', repeticiones: '5x semana', icono: null },
    { id: 2, nombre: 'Meditación', duracion: '15 min', intensidad: 'Bajo', repeticiones: 'Diario', icono: null },
    { id: 3, nombre: 'Caminar al aire libre', duracion: '45 min', intensidad: 'Bajo', repeticiones: 'Diario', icono: null },
    { id: 4, nombre: 'Tai Chi', duracion: '30 min', intensidad: 'Bajo', repeticiones: '3x semana', icono: null },
  ],

  DIABETES: [
    { id: 1, nombre: 'Caminar después de comer', duracion: '15 min', intensidad: 'Bajo', repeticiones: 'Diario', icono: null },
    { id: 2, nombre: 'Pilates', duracion: '30 min', intensidad: 'Moderado', repeticiones: '3x semana', icono: null },
    { id: 3, nombre: 'Entrenamiento de resistencia', duracion: '30 min', intensidad: 'Moderado', repeticiones: '2x semana', icono: null },
    { id: 4, nombre: 'Natación', duracion: '30 min', intensidad: 'Moderado', repeticiones: '2x semana', icono: null },
  ],
};
