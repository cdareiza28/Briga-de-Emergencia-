/* =========================================================
   ESCENARIOS - Emergencias: Casos Reales
   Cada pista: situación (5 s) → pregunta → explicación.
   points: 10 = adecuada | 3 = incompleta | 0 = peligrosa

   ROL DEL PARTICIPANTE Y DE LA BRIGADA (igual en todos los niveles):
   - El participante NO es brigadista: alerta, avisa a la BRIGADA DE
     EMERGENCIAS, se aleja del peligro, apoya en lo que la brigada le
     pida y sigue sus instrucciones.
   - La BRIGADA usa el extintor, atiende heridos, usa el DEA, coordina
     la evacuación y el corte de energía, y decide cuándo llamar al 123.
   - 123 solo si la gravedad lo amerita.
   ========================================================= */
const opt = (t, points, fb) => ({ t, points, fb });

const SCENARIOS = [
  {
    id: "incendio", icon: "🔥", title: "Incendio en una oficina", badge: "Alerta temprana",
    fx: "alarm", view: { yaw: 25, pitch: -30 },
    intro: "Es un día normal de trabajo. De pronto, huele a quemado cerca de tu puesto.",
    clues: [
      { id: "humo", label: "Humo y llamas",
        situation: "Sale humo y fuego de un computador. Hay compañeros cerca que todavía no se han dado cuenta.",
        q: "¿Qué haces primero?",
        options: [
          opt("Aviso en voz alta a mis compañeros para que se alejen y reporto el fuego a la brigada de emergencias.", 10, "¡Bien! Alertar a quienes están cerca y a la brigada protege a todos y pone la ayuda en marcha."),
          opt("Busco un vaso de agua y se lo echo al computador para apagar el fuego rápido.", 0, "Peligroso: el agua y la electricidad juntas pueden darte una descarga y extender el fuego."),
          opt("Llamo al 123 desde mi celular, pero no le aviso a nadie de la oficina.", 3, "Incompleto: primero avisa a quienes están cerca y a la brigada. La brigada decide si llama a los bomberos."),
          opt("Sigo trabajando un momento, porque seguramente el fuego se apaga solo.", 0, "Peligroso: un fuego pequeño puede crecer en segundos. Nunca ignores el humo.")
        ],
        tip: "Tu primera tarea es avisar: a quienes están cerca y a la brigada." },
      { id: "alarma", label: "Botón de alarma",
        situation: "En la pared hay un botón de alarma. El resto del piso todavía no sabe que hay fuego.",
        q: "¿Qué haces con la alarma?",
        options: [
          opt("Activo la alarma y le digo a la brigada exactamente dónde está el fuego.", 10, "¡Correcto! La alarma avisa a todo el piso y la brigada sabe a dónde ir."),
          opt("No la activo para no asustar a las personas mientras se resuelve.", 0, "Peligroso: retrasar la alarma quita tiempo para evacuar con calma."),
          opt("Espero a que mi jefe me autorice antes de activar la alarma.", 0, "Peligroso: ante un fuego real, cualquier persona puede y debe activarla."),
          opt("Activo la alarma, pero no le digo a nadie dónde está el fuego.", 3, "Incompleto: la alarma está bien, pero la brigada necesita el lugar exacto para llegar rápido.")
        ],
        tip: "Ubica los botones de alarma de tu piso." },
      { id: "extintor", label: "Extintor",
        situation: "Llega un brigadista para controlar el fuego. El extintor está en la pared, cerca de ti.",
        q: "¿Cómo actúas con el extintor?",
        options: [
          opt("Le señalo al brigadista dónde está el extintor y me alejo para darle espacio.", 10, "¡Correcto! La brigada está capacitada para usarlo y tú le ahorras tiempo."),
          opt("Tomo el extintor y lo uso yo mismo, aunque nunca me han enseñado cómo.", 0, "Peligroso: podrías lastimarte o quedar atrapado. Deja que la brigada lo use."),
          opt("No le digo nada y dejo que el brigadista busque el extintor por su cuenta.", 0, "Inadecuado: indicarle dónde está le ahorra segundos muy valiosos."),
          opt("Le llevo el extintor al brigadista y me quedo a su lado, entre el humo.", 3, "Incompleto: acercarle el extintor ayuda, pero luego aléjate del humo.")
        ],
        tip: "Si el fuego no se controla, la brigada llama a los bomberos (123)." },
      { id: "salida", label: "Salida",
        situation: "El humo aumenta y la brigada ordena evacuar el piso.",
        q: "¿Cómo sales?",
        options: [
          opt("Sigo las indicaciones de la brigada: salgo agachado por la ruta señalizada, sin usar el ascensor.", 10, "¡Muy bien! Cerca del piso hay menos humo. En el punto de encuentro, repórtate con la brigada."),
          opt("Bajo en el ascensor, porque es la forma más rápida de salir del edificio.", 0, "Peligroso: el ascensor puede detenerse o llevarte a un piso con humo."),
          opt("Regreso a mi puesto por el celular y la maleta antes de salir.", 0, "Peligroso: ningún objeto vale más que tu vida."),
          opt("Salgo por la puerta que se me ocurre, sin seguir las indicaciones de la brigada.", 3, "Incompleto: salir está bien, pero la brigada conoce la ruta segura y lleva la cuenta de las personas.")
        ],
        tip: "En el punto de encuentro, avísale a la brigada si falta alguien." }
    ]
  },
  {
    id: "inconsciente", icon: "❤️", title: "Persona inconsciente", badge: "Ayuda oportuna",
    fx: "none", view: { yaw: -20, pitch: -30 },
    intro: "Entras a la sala de reuniones y ves a un compañero en el piso.",
    clues: [
      { id: "entorno", label: "Revisar el lugar",
        situation: "Tu compañero está en el piso y no se mueve. Estás en la puerta de la sala.",
        q: "¿Qué haces primero?",
        options: [
          opt("Miro que el lugar sea seguro para mí y llamo a la brigada de emergencias.", 10, "¡Correcto! Tu seguridad primero y, de inmediato, la brigada en camino."),
          opt("Corro hacia él sin fijarme si hay cables, agua u otro peligro.", 0, "Riesgoso: si hay un peligro, también te puede afectar a ti."),
          opt("Le tomo una foto y la envío al chat del equipo para que alguien sepa.", 0, "Inadecuado: pierdes tiempo y no respetas la privacidad de tu compañero."),
          opt("Salgo a buscar a un brigadista por el edificio y lo dejo solo en la sala.", 3, "Incompleto: pide ayuda a la brigada en voz alta o por teléfono, sin dejarlo solo.")
        ],
        tip: "Ten a mano la línea interna de la brigada." },
      { id: "persona", label: "Compañero en el piso",
        situation: "La brigada viene en camino. Estás al lado de tu compañero, que tiene los ojos cerrados.",
        q: "¿Qué haces mientras llega la brigada?",
        options: [
          opt("Le hablo fuerte, le toco los hombros y miro si respira, para contárselo a la brigada.", 10, "¡Correcto! Esa información le permite a la brigada actuar más rápido."),
          opt("Le doy un vaso de agua para ver si reacciona.", 0, "Peligroso: una persona inconsciente se puede ahogar."),
          opt("Lo levanto y lo siento en una silla para que esté más cómodo.", 0, "Peligroso: moverlo puede empeorar una lesión. Espera a la brigada."),
          opt("Me quedo a su lado en silencio, sin revisar si responde o si respira.", 3, "Incompleto: acompañarlo está bien, pero revisar si responde y respira ayuda mucho a la brigada.")
        ],
        tip: "No muevas a la persona; espera a la brigada." },
      { id: "telefono", label: "Pedir ayuda",
        situation: "Tu compañero no responde y no respira con normalidad. Su vida está en peligro.",
        q: "¿A quién avisas?",
        options: [
          opt("Confirmo que la brigada viene en camino y pido a alguien que llame al 123, porque no respira bien.", 10, "¡Correcto! Si alguien no respira con normalidad, se necesita ambulancia (123) además de la brigada."),
          opt("Le aviso a la brigada y me quedo esperando, sin pedir que nadie llame al 123.", 3, "Incompleto: avisar a la brigada está bien, pero si no respira también hay que llamar al 123 de inmediato."),
          opt("Busco en internet qué se debe hacer antes de llamar a cualquier persona.", 0, "Peligroso: pierdes minutos muy valiosos."),
          opt("Espero unos minutos a ver si se despierta solo antes de avisar.", 0, "Peligroso: sin respiración normal, cada minuto cuenta.")
        ],
        tip: "Quien llame al 123 debe usar el altavoz: el operador puede dar instrucciones." },
      { id: "dea", label: "Desfibrilador (DEA)",
        situation: "La brigada llega con el desfibrilador (DEA) y empieza a atender a tu compañero.",
        q: "¿Cómo ayudas?",
        options: [
          opt("Me aparto para darle espacio a la brigada, sigo sus instrucciones y voy a la entrada a guiar a la ambulancia.", 10, "¡Excelente! Dar espacio y guiar a la ambulancia hace que la atención llegue más rápido."),
          opt("Le sostengo la mano a mi compañero mientras el DEA da la descarga.", 0, "Peligroso: nadie debe tocar a la persona durante la descarga."),
          opt("Grabo un video con el celular para mostrar después lo que pasó.", 0, "Inadecuado: distraes a la brigada y no respetas a tu compañero."),
          opt("Me quedo muy cerca mirando, aunque nadie me haya pedido ayuda.", 3, "Incompleto: estar encima estorba. Apártate y espera a que la brigada te pida algo.")
        ],
        tip: "Si la brigada aún no llega, cualquier persona puede encender el DEA y seguir sus instrucciones de voz." }
    ]
  },
  {
    id: "herida", icon: "🩹", title: "Accidente con una herida", badge: "Primeros auxilios",
    fx: "none", view: { yaw: 20, pitch: -30 },
    intro: "Estás en la cafetería. Una ventana se rompe y un compañero se corta la mano.",
    clues: [
      { id: "vidrios", label: "Vidrios en el piso",
        situation: "Hay vidrios en el piso y varias personas se acercan a mirar.",
        q: "¿Qué haces primero?",
        options: [
          opt("Aviso a la brigada, pido a los curiosos que se alejen y evito que alguien pise los vidrios.", 10, "¡Correcto! Evitas más heridos y la brigada llega rápido."),
          opt("Recojo los vidrios con las manos para que nadie más se corte.", 0, "Peligroso: te puedes cortar. Los vidrios los recoge personal con protección."),
          opt("Corro hacia mi compañero sin fijarme dónde piso.", 0, "Riesgoso: puedes resbalar o cortarte y ser otro herido."),
          opt("Llamo al 123 desde mi celular, pero no le aviso a la brigada.", 3, "Incompleto: una herida así la atiende primero la brigada; ella decide si hace falta el 123.")
        ],
        tip: "Señala la zona para que nadie pise los vidrios." },
      { id: "botiquin", label: "Botiquín",
        situation: "La brigada viene en camino. El botiquín de la cafetería está cerca de ti.",
        q: "¿Qué haces con el botiquín?",
        options: [
          opt("Lo tomo y se lo entrego a la brigada apenas llegue, para que atienda la herida.", 10, "¡Correcto! Así la brigada tiene todo listo al llegar."),
          opt("Lo abro y le echo alcohol directamente en la herida a mi compañero.", 0, "Inadecuado: el alcohol no detiene la sangre y lastima la herida."),
          opt("Le pongo algodón encima de la herida mientras llega la brigada.", 3, "Incompleto: el algodón se pega a la herida. Mejor ten el botiquín listo para la brigada."),
          opt("Lo dejo donde está, porque eso no me corresponde.", 0, "Inadecuado: acercarle el botiquín a la brigada es una gran ayuda.")
        ],
        tip: "Ubica dónde está el botiquín de tu piso." },
      { id: "herida", label: "Herida en la mano",
        situation: "Tu compañero sangra y tiene un pedazo de vidrio clavado en la mano.",
        q: "¿Qué haces mientras llega la brigada?",
        options: [
          opt("No le saco el vidrio, lo ayudo a sentarse, lo tranquilizo y le cuento a la brigada lo que pasó.", 10, "¡Correcto! La brigada atiende la herida y decide si debe ir al médico o llamar al 123."),
          opt("Le saco el vidrio de un tirón para que deje de doler.", 0, "Peligroso: el vidrio puede estar frenando el sangrado; al sacarlo puede sangrar más."),
          opt("Le pongo café molido en la herida para que pare la sangre.", 0, "Peligroso: contamina la herida y puede causar infecciones."),
          opt("Le cubro la mano con una toalla limpia, pero no le aviso a la brigada.", 3, "Incompleto: cubrirla ayuda, pero la brigada debe atenderlo y revisar el vidrio.")
        ],
        tip: "Los objetos clavados solo se retiran en un centro de salud." }
    ]
  },
  {
    id: "electrico", icon: "⚡", title: "Accidente eléctrico", badge: "Energía segura",
    fx: "flicker", view: { yaw: 30, pitch: -30 },
    intro: "En el cuarto técnico las luces parpadean. Un compañero quedó pegado a un cable.",
    clues: [
      { id: "charco", label: "Agua en el piso",
        situation: "Hay agua en el piso cerca de tu compañero y saltan chispas.",
        q: "¿Qué haces?",
        options: [
          opt("No piso el agua ni toco a mi compañero, aviso a la brigada y evito que otros se acerquen.", 10, "¡Correcto! El agua conduce la electricidad. Mantén a todos lejos."),
          opt("Paso por encima del agua para llegar rápido hasta mi compañero.", 0, "Peligroso: te puede dar una descarga."),
          opt("Busco un trapero y seco el agua antes de hacer cualquier otra cosa.", 0, "Peligroso: mientras haya energía, el agua sigue siendo un riesgo."),
          opt("Me pongo zapatos de goma y me acerco a mi compañero por el agua.", 3, "Incompleto: no es suficiente protección. Primero hay que cortar la energía.")
        ],
        tip: "Nunca te acerques a una persona electrocutada sin que se corte la energía." },
      { id: "cable", label: "Cable pelado",
        situation: "Tu compañero tocó un cable pelado y no se puede soltar.",
        q: "¿Qué haces?",
        options: [
          opt("No lo toco y aviso a la brigada para que se corte la energía de inmediato.", 10, "¡Correcto! Si lo tocas, la corriente pasa también por ti."),
          opt("Lo jalo de la ropa con las manos para separarlo del cable.", 0, "Peligroso: serías otra víctima."),
          opt("Lo empujo con un tubo de metal para alejarlo del cable.", 0, "Peligroso: el metal conduce la electricidad."),
          opt("Le grito que se suelte y me quedo esperando a que lo logre.", 3, "Insuficiente: la corriente contrae los músculos y no lo deja soltarse. Hay que cortar la energía.")
        ],
        tip: "La brigada también avisa a mantenimiento para revisar la instalación." },
      { id: "tablero", label: "Tablero eléctrico",
        situation: "Un brigadista te pide bajar el interruptor del tablero eléctrico, que está a tu lado.",
        q: "¿Qué haces?",
        options: [
          opt("Bajo el interruptor que me indica y le confirmo en voz alta que la energía está cortada.", 10, "¡Correcto! Confirmar le permite a la brigada atender a tu compañero con seguridad."),
          opt("Abro el tablero y toco los cables para ver cuál tiene corriente.", 0, "Peligroso: el interior del tablero solo lo manipula personal experto."),
          opt("Desconecto el cable pelado con la mano mientras busco el interruptor.", 0, "Peligroso: te expones a la misma descarga."),
          opt("Bajo el interruptor, pero no le confirmo nada al brigadista.", 3, "Incompleto: sin tu confirmación, la brigada no sabe si ya es seguro acercarse.")
        ],
        tip: "Ubica el tablero eléctrico de tu área." },
      { id: "escoba", label: "Escoba de madera",
        situation: "Si la energía no se pudiera cortar a tiempo, cerca hay una escoba con mango de madera seca.",
        q: "¿Qué harías?",
        options: [
          opt("Le paso la escoba al brigadista y me alejo; él separa a mi compañero parado sobre algo seco.", 10, "¡Correcto, como último recurso! La madera seca no conduce. Luego la brigada lo revisa y, si está grave, llama al 123."),
          opt("Uso un tubo de metal porque está más cerca que la escoba.", 0, "Peligroso: el metal conduce la electricidad."),
          opt("Lo separo yo mismo con las manos envueltas en una chaqueta.", 0, "Peligroso: la tela no te protege de la corriente."),
          opt("Le paso la escoba al brigadista, aunque él esté parado sobre el agua.", 3, "Riesgoso: la escoba sirve, pero quien la use debe estar sobre una superficie seca.")
        ],
        tip: "Quien recibe una descarga eléctrica debe ser revisado, aunque se vea bien." }
    ]
  },
  {
    id: "sismo", icon: "🌎", title: "Sismo", badge: "Calma en el sismo",
    fx: "shake", view: { yaw: 22, pitch: -30 },
    intro: "Estás en tu escritorio y el piso empieza a moverse con fuerza.",
    clues: [
      { id: "mesa", label: "Mesa resistente",
        situation: "Está temblando fuerte. Tienes un escritorio resistente al frente.",
        q: "¿Qué haces mientras tiembla?",
        options: [
          opt("Me agacho bajo el escritorio, me cubro la cabeza y me sujeto hasta que pare.", 10, "¡Correcto! Así te proteges de lo que cae."),
          opt("Corro hacia las escaleras mientras sigue temblando.", 0, "Peligroso: puedes caer o golpearte."),
          opt("Tomo el ascensor para salir lo más rápido posible.", 0, "Peligroso: puedes quedar atrapado."),
          opt("Me quedo de pie en el centro de la oficina, esperando a que pase.", 3, "Incompleto: de pie te pueden golpear objetos que caen.")
        ],
        tip: "Cuando deje de temblar, sigue las indicaciones de la brigada." },
      { id: "ventanas", label: "Ventanas",
        situation: "Sigue temblando. Las ventanas vibran y los vidrios crujen.",
        q: "¿Qué haces?",
        options: [
          opt("Me alejo de las ventanas y me protejo junto a un mueble resistente.", 10, "¡Correcto! Los vidrios pueden romperse."),
          opt("Me acerco a la ventana para ver qué está pasando afuera.", 0, "Peligroso: los vidrios te pueden herir."),
          opt("Abro la ventana para intentar salir por ahí.", 0, "Muy peligroso: puedes caer."),
          opt("Me cubro la cabeza con una carpeta, pero me quedo junto a la ventana.", 3, "Incompleto: cubrirte está bien, pero hazlo lejos de los vidrios.")
        ],
        tip: "Aléjate de vidrios, lámparas y objetos que cuelgan." },
      { id: "estanteria", label: "Compañero lesionado",
        situation: "Dejó de temblar. Una caja cayó de la estantería y golpeó a un compañero, que está en el piso.",
        q: "¿Qué haces?",
        options: [
          opt("No lo muevo, le hablo para tranquilizarlo y le aviso a la brigada dónde está.", 10, "¡Correcto! La brigada lo atiende y decide si llama al 123."),
          opt("Lo levanto y lo saco corriendo del edificio.", 0, "Peligroso: moverlo puede empeorar una lesión."),
          opt("Salgo del edificio sin decirle a nadie que hay un compañero herido.", 0, "Inadecuado: la brigada necesita saber que hay un lesionado."),
          opt("Llamo al 123 para contar que tembló, pero no le aviso a la brigada.", 3, "Incompleto: primero avisa a la brigada; ella atiende al herido y decide si hace falta el 123.")
        ],
        tip: "Informa a la brigada si ves heridos o personas atrapadas." },
      { id: "salida", label: "Evacuación",
        situation: "Dejó de temblar y la brigada indica que hay que evacuar.",
        q: "¿Qué haces ahora?",
        options: [
          opt("Sigo a la brigada por la ruta de evacuación y me reporto en el punto de encuentro.", 10, "¡Muy bien! Así la brigada sabe que estás a salvo."),
          opt("Vuelvo a mi puesto a seguir trabajando como si nada.", 0, "Inadecuado: puede haber réplicas o daños en el edificio."),
          opt("Prendo un encendedor para revisar los daños en la oficina.", 0, "Peligroso: no uses llamas después de un sismo."),
          opt("Salgo del edificio y me voy a mi casa sin avisarle a la brigada.", 3, "Incompleto: si no te reportas, la brigada podría buscarte adentro.")
        ],
        tip: "Para comunicarte con tu familia, usa mensajes de texto." }
    ]
  },
  {
    id: "quimico", icon: "🧪", title: "Derrame químico", badge: "Químicos seguros",
    fx: "gas", view: { yaw: -18, pitch: -30 },
    intro: "En la cafetería, a un compañero del aseo se le cayeron dos productos de limpieza. Se mezclaron en el piso y sale un olor fuerte que irrita.",
    clues: [
      { id: "derrame", label: "Químicos en el piso",
        situation: "Hay un charco de productos de limpieza mezclados. Sale un vapor que pica en la nariz.",
        q: "¿Qué haces primero?",
        options: [
          opt("Me alejo del charco, pido a los demás que salgan y aviso a la brigada.", 10, "¡Correcto! Mezclar productos de limpieza puede soltar vapores dañinos."),
          opt("Lo limpio con un trapo para que nadie se resbale.", 0, "Peligroso: te expones al químico sin protección."),
          opt("Le echo agua al charco para diluir el químico.", 0, "Peligroso: puede esparcirlo o soltar más vapor."),
          opt("Aviso a la brigada, pero me quedo cerca del charco mirando.", 3, "Incompleto: avisar está bien, pero aléjate del vapor.")
        ],
        tip: "Nunca mezcles productos de limpieza." },
      { id: "persona", label: "Compañero afectado",
        situation: "El compañero del aseo tiene los ojos rojos y dice que le arden.",
        q: "¿Cómo lo ayudas?",
        options: [
          opt("Lo llevo lejos del vapor, le pido que no se frote los ojos y aviso a la brigada para que lo atienda.", 10, "¡Correcto! La brigada le lava los ojos con agua limpia y decide si necesita más atención."),
          opt("Le digo que se frote los ojos para que se le pase el ardor.", 0, "Peligroso: frotarlos empeora la irritación."),
          opt("Le pongo limón o leche en los ojos para calmar el ardor.", 0, "Peligroso: puede causar más daño."),
          opt("Lo saco de la cafetería, pero no le aviso a la brigada.", 3, "Incompleto: alejarlo está bien, pero la brigada debe atenderlo.")
        ],
        tip: "Si alguien tiene dificultad para respirar, la brigada llama al 123." },
      { id: "etiqueta", label: "Carro de aseo",
        situation: "En el carro de aseo están los envases de los productos que se cayeron.",
        q: "¿Cómo ayudas a la brigada?",
        options: [
          opt("Le digo a la brigada qué productos eran y dónde están los envases, sin tocarlos.", 10, "¡Correcto! Con esa información la brigada sabe cómo actuar."),
          opt("Huelo los envases para saber qué producto era.", 0, "Peligroso: puedes inhalar vapores."),
          opt("Le echo otro producto al charco para neutralizarlo.", 0, "Muy peligroso: puede empeorar la reacción."),
          opt("Le cuento a la brigada lo que pasó, pero recojo los envases con las manos para mostrárselos.", 3, "Incompleto: dar la información está bien, pero no toques los envases sin protección.")
        ],
        tip: "Las etiquetas y hojas de seguridad dicen cómo actuar con cada producto." },
      { id: "ventana", label: "Ventana",
        situation: "El olor se empieza a sentir en toda la cafetería.",
        q: "¿Qué haces?",
        options: [
          opt("Si la brigada me lo indica, abro la ventana sin acercarme al charco y luego salgo.", 10, "¡Correcto! Ventilar ayuda, siguiendo a la brigada y lejos del químico."),
          opt("Cierro puertas y ventanas para que el olor no llegue a la oficina.", 0, "Peligroso: el vapor se concentra adentro."),
          opt("Echo ambientador para tapar el olor.", 0, "Inadecuado: puede reaccionar con el químico y no elimina el vapor."),
          opt("Me quedo adentro abanicando el vapor con una toalla.", 3, "Incompleto: no te quedes respirando el vapor.")
        ],
        tip: "Sigue las indicaciones de la brigada sobre ventilación." },
      { id: "salida", label: "Salida",
        situation: "La brigada ordena desalojar la cafetería.",
        q: "¿Qué haces?",
        options: [
          opt("Salgo, me alejo y no vuelvo hasta que la brigada diga que es seguro.", 10, "¡Excelente! La limpieza la hace personal capacitado con el kit de derrames."),
          opt("Vuelvo a la cafetería por mi café antes de irme.", 0, "Peligroso: te expones al vapor."),
          opt("Ayudo a limpiar el derrame sin guantes ni tapabocas.", 0, "Peligroso: solo lo limpia personal con protección y kit de derrames."),
          opt("Salgo, pero me quedo en la puerta mirando lo que pasa.", 3, "Incompleto: aléjate para no respirar el vapor.")
        ],
        tip: "El kit de derrames lo usa personal capacitado y protegido." }
    ]
  }
];
