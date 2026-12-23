/* Contenido extra de las lecciones: animaciones y juegos. Se insertan en la posición "at" (índice del bloque original). */
window.EXTRAS = {
  'm1-l1': [
    { at: 3, b: ['anim', 'gen', { p: 'Tú escribes: «La capital de Francia es»', steps: [
      [['París', 93], ['Lyon', 3], ['Roma', 2]], [[',', 71], [' una', 14], ['.', 9]], [[' ciudad', 62], [' famosa', 21], [' muy', 8]],
      [[' famosa', 55], [' conocida', 28], [' grande', 9]], [[' por', 88], [' en', 6], [' gracias', 3]], [[' la', 82], [' su', 11], [' el', 4]],
      [[' Torre', 64], [' gastronomía', 15], [' moda', 12]], [[' Eiffel', 97], [' de', 1], ['.', 1]], [['.', 90], [',', 7], ['!', 1]]] },
      'Cada pieza se elige entre varias opciones posibles. Los porcentajes son ilustrativos, no reales.'] },
    { at: 4, b: ['game', 'order', { t: 'Ordena cómo genera Claude una respuesta', items: ['Recibe tu mensaje', 'Lo convierte en tokens', 'El modelo calcula la mejor continuación', 'Añade el siguiente token a la respuesta', 'Repite hasta terminar'] }] },
    { at: 17, b: ['game', 'match', { t: 'Une cada concepto con su significado', pairs: [['Token', 'Fragmento de texto con el que Claude lee y escribe'], ['Entrenamiento', 'Fase en la que aprendió patrones de enormes cantidades de texto'], ['Inferencia', 'Cuando genera la respuesta a tu mensaje'], ['Corte de conocimiento', 'Fecha hasta la que llegan los datos con los que se entrenó']] }] }
  ],
  'm1-l2': [
    { at: 14, b: ['game', 'judge', { t: '¿Buena o mala idea al elegir modelo?', cards: [
      ['Usar siempre el modelo más grande, aunque la tarea sea sencilla y repetitiva.', false, 'Para tareas simples conviene un modelo rápido y económico; el más grande se reserva para lo difícil.'],
      ['Para un análisis complejo con muchas variables, usar un modelo más capaz aunque tarde más.', true, 'Cuando la tarea es difícil, la calidad del razonamiento pesa más que la velocidad.'],
      ['Probar primero con un modelo ligero y subir de nivel solo si el resultado no alcanza.', true, 'Así ahorras tiempo y consumo, y subes solo cuando hace falta.']] }] }
  ],
  'm1-l3': [
    { at: 3, b: ['anim', 'flow', { steps: [['Tu pregunta', 'Claude recibe tu mensaje y el contexto de la conversación.'], ['Piensa', 'Con más esfuerzo dedica más razonamiento antes de contestar.'], ['Revisa', 'Puede comprobar y corregir su propio plan.'], ['Responde', 'Te entrega la respuesta final, ya trabajada.']] }, 'Más esfuerzo suele significar más tiempo y más consumo antes de la respuesta.'] },
    { at: 10, b: ['game', 'judge', { t: '¿Buena o mala idea con el nivel de esfuerzo?', cards: [
      ['Subir siempre el esfuerzo al máximo, porque nunca cuesta nada.', false, 'Más esfuerzo suele traer más espera y más consumo: úsalo donde aporta.'],
      ['Usar esfuerzo bajo para una consulta sencilla, como reformular una frase.', true, 'Para tareas simples, un esfuerzo bajo basta y responde más rápido.'],
      ['Subir el esfuerzo en un problema de varios pasos con trampas.', true, 'Los problemas con varios pasos son donde más rinde razonar con calma.']] }] }
  ],
  'm1-l4': [
    { at: 13, b: ['game', 'judge', { t: '¿Verdadero o falso sobre planes y límites?', y: 'Verdadero', n: 'Falso', cards: [
      ['Los planes y límites pueden cambiar, así que conviene revisar la documentación oficial antes de decidir.', true, 'Las funciones y los planes cambian con el tiempo; la fuente oficial es la que manda.'],
      ['Todas las funciones están igual de disponibles en todos los planes y aplicaciones.', false, 'Cada aplicación y plan tiene sus propias funciones y límites.']] }] }
  ]
};
