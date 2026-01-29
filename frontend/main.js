console.log('hi there')
// variables mes
let indicadorMes = document.getElementById("mes")
// variables mes actual
let hoy = new Date()
let mesActual = hoy.toISOString().slice(0,7)
// variables boton
let btn = document.getElementById('agregar-vecinos')
let btnGastos = document.getElementById('agregar-gastos')
// variables de modal
let btnCerrar = document.getElementById('btn-cancelar')
let btnConfirmar = document.getElementById('btn-aceptar')
let modal = document.getElementById('modal')
let modalGastos = document.getElementById('modal-gastos')
let btnGastoCerrar=document.getElementById('btn-cancelar-gasto')
let btnGastoConfirmar=document.getElementById('btn-aceptar-gasto')
let nombre = document.getElementById('nombreVecino')
// lista de vecinos
let vecinos = []
let lista = document.getElementById('lista-vecinos')
// lsita de gastos
let gastos=[]
let listaGastos = document.getElementById('lista-gastos')
let descripcion = document.getElementById('descripcion-gasto')
let montoGasto = document.getElementById('valor-gasto')
// variable de local storage
const vecinosGuardados = localStorage.getItem('vecinos')
// logica local del server
fetch('http://localhost:3000/vecinos')
    .then(res => res.json())
    .then(data =>{
        vecinos = data
        listaVecinos()
        total()
        totalGasto()
    })
// logica del mes 
indicadorMes.addEventListener ('change', () =>{
    console.log(indicadorMes.value)
    listaVecinos()
    total()
    totalGasto()
    totalFinal()
    cargarGastos()
})
// seteo de mes actual
indicadorMes.value = mesActual
// guardado de local storage
localStorage.setItem('gastos-01-2026', 'hola mundo')
// logica del boton 
btn.addEventListener ('click' ,()=>{
    modal.classList.add('activo')
    console.log('boton funciona')
})
// logica del modal y agregar vecino
btnCerrar.addEventListener('click', () =>{
    modal.classList.remove('activo')
})
// hay que ajustar aca para que el value no pase vacio
btnConfirmar.addEventListener('click', () =>{
    if(!nombre.value.trim()){
        alert('por favor, ingresa el nombre del vecino')
        return
    }
    modal.classList.remove('activo')
    alert('Vecino agregado: ' + nombre.value)
    fetch('http://localhost:3000/vecinos',{
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json'
        },
        body: JSON.stringify({
            nombre: nombre.value
        })
    })
    .then(res=>res.json())
    .then(data =>{
        console.log('vecinos creados en el server' , data)
        vecinos.push(data)
        listaVecinos()
        total()
        nombre.value = ''
    })
    .catch(error =>{
        console.log('no se pudo guardar vecino', error)
    })
})
// logica de boton gastos
btnGastos.addEventListener ('click', ()=>{
    console.log('boton de gastos funciona')
    modalGastos.classList.add('activo')
})
btnGastoCerrar.addEventListener('click', ()=>{
    modalGastos.classList.remove('activo')
})
btnGastoConfirmar.addEventListener('click', ()=>{
    if(!descripcion.value.trim()){
        alert('por favor, ingresa una descripcion')
        return
    }
    if(!montoGasto.value.trim()){
        alert('por favor, ingresa el monto')
        return
    }
    modalGastos.classList.remove('activo')
    console.log('gasto confirmado')
    const mes = indicadorMes.value
    alert('gasto agregado agregado: ' + descripcion.value)
    fetch('http://localhost:3000/gastos',{
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json'
        },
        body: JSON.stringify({
            descripcion: descripcion.value,
            monto:Number(montoGasto.value),
            mes: mes
        })
    })
    .then(res=>res.json())
    .then(data =>{
        console.log('gastos creados en el server' , data)
        gastos.push(data)
        cargarGastos()
        totalFinal()
        // limpieza de inputs
        descripcion.value = ''
        montoGasto= ''
    })
    .catch(error =>{
        console.log('error al cargar gasto', error)
    })
})

vecinos.forEach(vecino => {
    console.log(vecino)
});
// render de lista para vecinos
function listaVecinos(){
    lista.innerHTML= ''
    // validacion de arreglo
    if(lista.length===0){
        lista.innerHTML='<p>No hay vecinos guardados</p>'
    }

    // crea un div y agrega una clase por cada vecino del array
    vecinos.forEach(vecino=>{
        const div = document.createElement('div')
        div.classList.add('vecino')
        // se agrega los elementos al div
        div.innerHTML = `
        <span class="nombre">${vecino.nombre}</span>
        <input type = "number" placeholder = "Monto del mes" class="monto" required>
        <input type = "checkbox" class="check" required>
        `
        let confirmacionDePago = div.querySelector('.check')
        let confirmacionDeMonto = div.querySelector('.monto')

        const mesSeleccionado = indicadorMes.value
        confirmacionDePago.checked=vecino.meses?.[mesSeleccionado]?.pago || false 
        confirmacionDeMonto.value=vecino.meses?.[mesSeleccionado]?.monto || ''
        confirmacionDeMonto.addEventListener('change', (e)=>{
            actualizarVecinoServer(vecino.id,e.target.value,confirmacionDePago.checked)
        })
        confirmacionDePago.addEventListener('change', (e)=>{
            actualizarVecinoServer(vecino.id,confirmacionDeMonto.value,e.target.checked)
        })
        // se agrega el div al DOM
        lista.appendChild(div)
    })
}
// render de pagos y montos 
let actualizarVecino = (vecinoID, monto, pago)=>{
    console.log('1. Parámetros recibidos:', {vecinoID, monto, pago})
    const vecino = vecinos.find(v=>v.id===vecinoID)    
    console.log('2. Vecino encontrado:', vecino)
    if(!vecino) return
    const mes = indicadorMes.value
    console.log('3. Mes seleccionado:', mes)
    if(!vecino.meses){
        console.log('4. Se creó vecino.meses')
        vecino.meses={}
    }

    vecino.meses[mes] = {
        monto: Number(monto),
        pago: pago
    }
    console.log('5. Datos guardados en vecino.meses:', vecino.meses)
    console.log('6. Array completo de vecinos:', vecinos)
    localStorage.setItem('vecinos',JSON.stringify(vecinos))
    console.log('7. Guardado en localStorage')
}
let actualizarVecinoServer = (vecinoID, monto, pago) => {
    // se guarda el valor del mes en una variable
    const mes = indicadorMes.value
    fetch(`http://localhost:3000/vecinos/${vecinoID}`, {
        method:'PUT',
        headers:{
            'content-type': 'application/json'
        }, 
        body: JSON.stringify({
            mes: mes,
            pago: pago,
            monto: monto
        })
    })
    .then(res => res.json())
    .then(data=> {
        console.log('vecino actualizado en el servidor' , data)
        const vecino = vecinos.find(v => v.id === vecinoID)
        if(vecino){
            vecino.meses = data.meses
            total()
        }
    })
    .catch(error=>{
        console.log('error al actualizar vecino', error)
        alert('error al guardar cambios')
    })
}
// logica para devolver el total
let total = () =>{
    const mes = indicadorMes.value
    fetch(`http://localhost:3000/vecinos/resumen/${mes}`)
    .then(res => res.json())
    .then(data=>{
        console.log('resumen recibido', data)

        const elementoTotal = document.getElementById('total')

        elementoTotal.textContent = '$' + data.total.toLocaleString('es-AR')
    })

    .catch(error=>{
        console.log('error al devolver el total' , error)
    })
}

// logica para devolver el total
let totalGasto = () =>{
    const mes = indicadorMes.value
    fetch(`http://localhost:3000/gastos/resumen/${mes}`)
    .then(res => res.json())
    .then(data=>{
        console.log('resumen recibido', data)

        const elementoTotal = document.getElementById('total-gastos')

        elementoTotal.textContent = '$' + data.total.toLocaleString('es-AR')
    })

    .catch(error=>{
        console.log('error al devolver el total' , error)
    })
}
// logica de total final 
let totalFinal = () =>{
    const mes = indicadorMes.value
    let totalRecaudado=0

    // analizo el total de los vecinos
    vecinos.forEach(vecino =>{
        const monto = vecino.meses?.[mes]?.monto || 0
        totalRecaudado += monto
    })
    // analizo el total de gastos
    let totalGastado = 0
    gastos.forEach(gasto =>{
        totalGastado += gasto.monto
    })
    // calcula el saldo final
    const saldo = totalRecaudado-totalGastado   
    // lo ejecuta en el dom
    const elementoSaldo = document.getElementById('total-final')
    elementoSaldo.textContent = '$' + saldo.toLocaleString('es-AR')
}
// LOGICA DE GASTOS
const cargarGastos = () =>{
    const mes = indicadorMes.value
    fetch(`http://localhost:3000/gastos/${mes}`)
    .then(res => res.json())
    .then(data=>{
        console.log('Gastos recibidos:', data)
        console.log('Tipo de data:', typeof data)  
        console.log('¿Es array?:', Array.isArray(data))
        console.log('gastos recibidos', data)
        gastos = data
        listaDeGastos()
        totalFinal()
    })
    .catch(error=>{
        console.log('no se pudo cargar gastos', error)
    })
}
const listaDeGastos =() => {
    listaGastos.innerHTML= ''
    // validacion de arreglo
    if(gastos.length===0){
        listaGastos.innerHTML='<p>No hay gastos guardados</p>'
    }
    // crea un div y agrega una clase por cada vecino del array
    gastos.forEach(gasto=>{
        const div = document.createElement('div')
        div.classList.add('gasto')
        // se agrega los elementos al div
        div.innerHTML = `
        <h4>Descripcion:<h4>
        <p>${gasto.descripcion}</p>
        <h4>Monto:<h4>
        <span class="cifra">${gasto.monto.toLocaleString('es-AR')}$</span>
        `
        // se agrega el div al DOM
        listaGastos.appendChild(div)
    })
}
listaVecinos()
cargarGastos()
totalFinal()


