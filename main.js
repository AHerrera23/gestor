console.log('hi there')
// variables mes
let indicadorMes = document.getElementById("mes")
// variables mes actual
let hoy = new Date()
let mesActual = hoy.toISOString().slice(0,7)
// variables boton
let btn = document.getElementById('agregar-vecinos')
// variables de modal
let btnCerrar = document.getElementById('btn-cancelar')
let btnConfirmar = document.getElementById('btn-aceptar')
let modal = document.getElementById('modal')
let nombre = document.getElementById('nombreVecino')
// lista de vecinos
let lista = document.getElementById('lista-vecinos')
// variables de vecinos
let vecinos= []
// variable de local storage
const vecinosGuardados = localStorage.getItem('vecinos')
// logica de local storage
if(vecinosGuardados){
    vecinos=JSON.parse(vecinosGuardados)
}else{
    vecinos = []
}
// logica del mes 
indicadorMes.addEventListener ('change', () =>{
    console.log(indicadorMes.value)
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
    modal.classList.remove('activo')
    alert('Vecino agregado' + nombre.value)
    const vecino = {
        id: Date.now(),
        nombre: nombre.value
    };
    vecinos.push(vecino)
    localStorage.setItem('vecinos', JSON.stringify(vecinos))
    console.log(vecinos)
    listaVecinos()
})
vecinos.forEach(vecino => {
    console.log(vecino)
});
// render de lista para vecinos
function listaVecinos(){
    lista.innerHTML= ''
    // crea un div y agrega una clase por cada vecino del array
    vecinos.forEach(vecino=>{
        const div = document.createElement('div')
        div.classList.add('vecino')
        // se agrega los elementos al div
        div.innerHTML = `
        <span class="nombre">${vecino.nombre}</span>
        <input type = "number" placeholder = "Monto del mes">
        <input type = "checkbox">
        `
        // se agrega el div al DOM
        lista.appendChild(div)
    })
}
listaVecinos()


