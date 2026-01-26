const CAMPOS_COMUNES = [
  {
    id: 'animo',
    etiqueta: 'Estado de Ánimo',
    tipo: 'select',
    opciones: ['Bueno', 'Regular', 'Malo'],
    obligatorio: true,
  },
];

export const ENFERMEDADES = {
  COLESTEROL: {
    id: 'colesterol',
    nombre: 'Colesterol',
    color: '#f6953bff',
    colorOscuro: '#af561eff',
    colorClaro: '#fff7efff',
    icono: '',
    iconoImagen: require('../../assets/icons/colesterol.png'),
    descripcion: 'Mantén tu colesterol bajo control',
    
    campos: [
      // Campos principales requeridos
      { id: 'colesterolTotal', etiqueta: 'Colesterol Total', unidad: 'mg/dL', min: 0, max: 400, obligatorio: true, tipo: 'numero' },
      { id: 'calorias', etiqueta: 'Calorías Consumidas', unidad: 'kcal', min: 0, max: 10000, obligatorio: true, tipo: 'numero' },
      { id: 'tiempoEjercicio', etiqueta: 'Tiempo de Ejercicio', unidad: 'min', min: 0, max: 300, obligatorio: true, tipo: 'numero' },
      ...CAMPOS_COMUNES,
      
      // Campos adicionales recomendados
      { id: 'ldl', etiqueta: 'LDL', unidad: 'mg/dL', min: 0, max: 400, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'hdl', etiqueta: 'HDL', unidad: 'mg/dL', min: 0, max: 100, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionSistolica', etiqueta: 'Presión Sistólica', unidad: 'mmHg', min: 60, max: 250, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionDiastolica', etiqueta: 'Presión Diastólica', unidad: 'mmHg', min: 40, max: 150, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'pulso', etiqueta: 'Pulso', unidad: 'lpm', min: 40, max: 200, obligatorio: false, tipo: 'numero', recomendado: true },
    ],
    
    umbrales: {
      bien: { max: 200, color: '#10B981', etiqueta: 'Normal' },
      advertencia: { max: 240, color: '#F59E0B', etiqueta: 'Elevado' },
      peligro: { max: 500, color: '#EF4444', etiqueta: 'Muy Elevado' },
    },
    
    consejos: [
      'Reduce grasas saturadas en tu dieta',
      'Aumenta ejercicio moderado a 150 min/semana',
      'Evita alimentos fritos y ultra procesados',
      'Consume pescado rico en Omega-3 (2-3 veces/semana)',
      'Aumenta fibra soluble (avena, manzana)',
      'Limita sal a 5g diarios',
    ],
    
    ejercicios: [
      { id: 1, nombre: 'Caminar', duracion: '30 min', intensidad: 'Moderado', frecuencia: 'Diario' },
      { id: 2, nombre: 'Nadar', duracion: '3 series x 15 min', series: 3, tiempoSerie: 15, intensidad: 'Moderado-Alto', frecuencia: '3x semana' },
      { id: 3, nombre: 'Ciclismo', duracion: '4 series x 10 min', series: 4, tiempoSerie: 10, intensidad: 'Moderado', frecuencia: '4x semana' },
      { id: 4, nombre: 'Trote ligero', duracion: '3 series x 10 min', series: 3, tiempoSerie: 10, intensidad: 'Moderado-Alto', frecuencia: '3x semana' },
    ],
    // Ejercicios de cardio: duración continua en minutos
  },

  HIPERTENSION: {
    id: 'hipertension',
    nombre: 'Hipertensión',
    color: '#EF4444',
    colorOscuro: '#7F1D1D',
    colorClaro: '#FEF2F2',
    icono: '',
    iconoImagen: require('../../assets/icons/hipertension.png'),
    descripcion: 'Controla tu presión arterial',
    
    campos: [
      // Campos principales requeridos
      { id: 'presionSistolica', etiqueta: 'Presión Sistólica', unidad: 'mmHg', min: 60, max: 250, obligatorio: true, tipo: 'numero' },
      { id: 'presionDiastolica', etiqueta: 'Presión Diastólica', unidad: 'mmHg', min: 40, max: 150, obligatorio: true, tipo: 'numero' },
      { id: 'calorias', etiqueta: 'Calorías Consumidas', unidad: 'kcal', min: 0, max: 10000, obligatorio: true, tipo: 'numero' },
      { id: 'tiempoEjercicio', etiqueta: 'Tiempo de Ejercicio', unidad: 'min', min: 0, max: 300, obligatorio: true, tipo: 'numero' },
      ...CAMPOS_COMUNES,
      
      // Campos adicionales recomendados
      { id: 'pulso', etiqueta: 'Pulso', unidad: 'lpm', min: 40, max: 200, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'peso', etiqueta: 'Peso Actual', unidad: 'kg', min: 20, max: 300, obligatorio: false, tipo: 'numero', recomendado: true },
    ],
    
    umbrales: {
      bien: { max: 120, color: '#10B981', etiqueta: 'Normal' },
      advertencia: { max: 139, color: '#F59E0B', etiqueta: 'Elevada' },
      peligro: { max: 500, color: '#EF4444', etiqueta: 'Crítica' },
    },
    
    consejos: [
      'Reduce la ingesta de sodio a menos de 2.3g/día',
      'Practica técnicas de relajación diariamente',
      'Realiza ejercicio aeróbico 150 min/semana',
      'Evita el estrés excesivo y duerme 7-8 horas',
      'Limita consumo de alcohol',
      'Mantén un peso saludable (IMC 18.5-24.9)',
    ],
    
    ejercicios: [
      { id: 1, nombre: 'Yoga', duracion: '3 series x 15 min', series: 3, tiempoSerie: 15, intensidad: 'Bajo', frecuencia: '5x semana' },
      { id: 2, nombre: 'Meditación', duracion: '3 series x 5 min', series: 3, tiempoSerie: 5, intensidad: 'Bajo', frecuencia: 'Diario' },
      { id: 3, nombre: 'Caminar al aire libre', duracion: '3 series x 15 min', series: 3, tiempoSerie: 15, intensidad: 'Bajo', frecuencia: 'Diario' },
      { id: 4, nombre: 'Tai Chi', duracion: '3 series x 10 min', series: 3, tiempoSerie: 10, intensidad: 'Bajo', frecuencia: '3x semana' },
    ],
    // Ejercicios de relajación: duración continua en minutos
  },

  DIABETES: {
    id: 'diabetes',
    nombre: 'Diabetes',
    color: '#e4c633ff',
    colorOscuro: '#af9c0bff',
    colorClaro: '#FAF5FF',
    icono: '',
    iconoImagen: require('../../assets/icons/diabetes.png'),
    descripcion: 'Monitorea tu glucosa regularmente',
    
    campos: [
      // Campos principales requeridos
      { id: 'glucosa', etiqueta: 'Glucosa en Sangre', unidad: 'mg/dL', min: 40, max: 600, obligatorio: true, tipo: 'numero' },
      { id: 'calorias', etiqueta: 'Calorías Consumidas', unidad: 'kcal', min: 0, max: 10000, obligatorio: true, tipo: 'numero' },
      { id: 'tiempoEjercicio', etiqueta: 'Tiempo de Ejercicio', unidad: 'min', min: 0, max: 300, obligatorio: true, tipo: 'numero' },
      ...CAMPOS_COMUNES,
      
      // Campos adicionales recomendados
      { id: 'pulso', etiqueta: 'Pulso', unidad: 'lpm', min: 40, max: 200, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionSistolica', etiqueta: 'Presión Sistólica', unidad: 'mmHg', min: 60, max: 250, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionDiastolica', etiqueta: 'Presión Diastólica', unidad: 'mmHg', min: 40, max: 150, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'ingestaHidratos', etiqueta: 'Ingesta de Hidratos', unidad: 'g', min: 0, max: 500, obligatorio: false, tipo: 'numero', recomendado: true },
    ],
    
    umbrales: {
      bien: { max: 100, color: '#10B981', etiqueta: 'Normal' },
      advertencia: { max: 126, color: '#F59E0B', etiqueta: 'Prediabetes' },
      peligro: { max: 1000, color: '#EF4444', etiqueta: 'Elevada' },
    },
    
    consejos: [
      'Controla la ingesta de azúcares simples',
      'Come carbohidratos complejos de bajo índice glucémico',
      'Realiza pruebas de glucosa regularmente',
      'Mantén un horario regular de comidas',
      'Realiza ejercicio moderado después de comer',
      'Bebe agua y evita bebidas azucaradas',
    ],
    
    ejercicios: [
      { id: 1, nombre: 'Caminar después de comer', duracion: '15 min', intensidad: 'Bajo', frecuencia: 'Diario' },
      { id: 2, nombre: 'Pilates', duracion: '3 series x 10 min', series: 3, tiempoSerie: 10, intensidad: 'Moderado', frecuencia: '3x semana' },
      { id: 3, nombre: 'Entrenamiento de resistencia', duracion: '4 series x 7.5 min', series: 4, tiempoSerie: 7.5, intensidad: 'Moderado', frecuencia: '2x semana' },
      { id: 4, nombre: 'Natación', duracion: '3 series x 10 min', series: 3, tiempoSerie: 10, intensidad: 'Moderado', frecuencia: '2x semana' },
    ],
    // Ejercicios de control glucémico: duración continua en minutos
  },

  SOBREPESO: {
    id: 'sobrepeso',
    nombre: 'Sobrepeso/Obesidad',
    color: '#16cbf9ff',
    colorOscuro: '#0e5792ff',
    colorClaro: '#FFF7ED',
    icono: '',
    iconoImagen: require('../../assets/icons/obesidad.png'),
    descripcion: 'Controla tu peso de forma saludable',
    
    campos: [
      // Campos principales requeridos
      { id: 'peso', etiqueta: 'Peso Actual', unidad: 'kg', min: 20, max: 300, obligatorio: true, tipo: 'numero' },
      { id: 'altura', etiqueta: 'Altura', unidad: 'cm', min: 100, max: 250, obligatorio: true, tipo: 'numero' },
      { id: 'imc', etiqueta: 'IMC', unidad: '', obligatorio: false, tipo: 'numero', automatico: true, visible: true },
      { id: 'calorias', etiqueta: 'Calorías Consumidas', unidad: 'kcal', min: 0, max: 10000, obligatorio: true, tipo: 'numero' },
      { id: 'tiempoEjercicio', etiqueta: 'Tiempo de Ejercicio', unidad: 'min', min: 0, max: 300, obligatorio: true, tipo: 'numero' },
      ...CAMPOS_COMUNES,
      
      // Campos adicionales recomendados
      { id: 'pulso', etiqueta: 'Pulso', unidad: 'lpm', min: 40, max: 200, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionSistolica', etiqueta: 'Presión Sistólica', unidad: 'mmHg', min: 60, max: 250, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'presionDiastolica', etiqueta: 'Presión Diastólica', unidad: 'mmHg', min: 40, max: 150, obligatorio: false, tipo: 'numero', recomendado: true },
      { id: 'perimetroCintura', etiqueta: 'Perímetro Cintura', unidad: 'cm', min: 30, max: 200, obligatorio: false, tipo: 'numero', recomendado: true },
    ],
    
    umbrales: {
      bien: { max: 24.9, color: '#10B981', etiqueta: 'Peso Normal' },
      advertencia: { max: 29.9, color: '#F59E0B', etiqueta: 'Sobrepeso' },
      peligro: { max: 100, color: '#EF4444', etiqueta: 'Obesidad' },
    },
    
    consejos: [
      'Realiza actividad física diaria (al menos 30 min)',
      'Mantén una dieta balanceada y variada',
      'Bebe al menos 8 vasos de agua diarios',
      'Duerme 7-8 horas diarias',
      'Evita alimentos ultraprocesados',
      'Come despacio y mastica bien los alimentos',
    ],
    
    ejercicios: [
      { id: 1, nombre: 'Sentadillas', duracion: '3 series x 1 min', series: 3, tiempoSerie: 1, intensidad: 'Alto', frecuencia: '4x semana' },
      { id: 2, nombre: 'Flexiones en pared', duracion: '3 series x 1.5 min', series: 3, tiempoSerie: 1.5, intensidad: 'Alto', frecuencia: '3x semana' },
      { id: 3, nombre: 'Burpees', duracion: '3 series x 2 min', series: 3, tiempoSerie: 2, intensidad: 'Muy Alto', frecuencia: '2x semana' },
      { id: 4, nombre: 'Saltar cuerda', duracion: '15 min', intensidad: 'Alto', frecuencia: '3x semana' },
      { id: 5, nombre: 'HIIT', duracion: '20 min', intensidad: 'Muy Alto', frecuencia: '2x semana' },
    ],
    // Ejercicios de alta intensidad: primeros 3 con series (descanso 10s), últimos 2 continuos
  },
};

export const EJERCICIOS = {
  COLESTEROL: ENFERMEDADES.COLESTEROL.ejercicios,
  HIPERTENSION: ENFERMEDADES.HIPERTENSION.ejercicios,
  DIABETES: ENFERMEDADES.DIABETES.ejercicios,
  SOBREPESO: ENFERMEDADES.SOBREPESO.ejercicios,
};
