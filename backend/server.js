// llamo a express para crear la DB
const express = require("express");
//llamamos a cors
const cors = require("cors");
// llamamos a fs-modulo para manejar archivos
const fs = require("fs")
//lamamos a path-modulo para manejar rutas de archivos 
const path = require("path");
const { json } = require("stream/consumers");
const { error } = require("console");

// incializo express
const app = express();
// incializamos cors
app.use(cors());
// le indico que la informacion que va a recibir en JSON
app.use(express.json());
// indicamos un puerto
const PORT = 3000;
// respuesta del servidor a entrada
app.get("/", (req, res) => {
  res.send("hola mundo");
});

// logica de vecinos
// incializamos la puerta de entrada
app.get("/vecinos", (req, res) => {
  console.log("pidieron a los vecinos");
  res.json(vecinos);
});
app.post("/vecinos", (req, res) => {
  // validaciones de seguridad
  if(!req.body.nombre || !req.body.nombre,trim()){
    return res.status(400).json({
      error: "el nombre es obligatorio"
    })
  }
  // creo de nuevo el objeto que tenia en main pero dentro del server
  const vecino = {
    id: Date.now(),
    nombre: req.body.nombre,
    meses: {},
  };
  // lo agrego al arreglo
  vecinos.push(vecino);

  guardarVecino()
  // se da como respuesta en un json
  res.json(vecino);
});

// actualizacion de valores
app.put("/vecinos/:id", (req, res) => {
  // guarda el pedido de url (id de los vecinos)
  const vecinosID = Number(req.params.id);
  // busca al vecino
  const vecino = vecinos.find((v) => v.id === vecinosID);
  // validacion tecnica de vecinos
  if (!vecino) {
    return res.status(404).json({ error: "vecino no encontrado" });
  }
    // extre los datos del front
  const{mes,pago,monto}=req.body
  // si meses no existe se crea
  if(!vecino.meses){
    vecino.meses={}
  }
  // se guardan los valores en el objeto
  vecino.meses[mes] = {
    monto: Number(monto),
    pago: pago
  }
  guardarVecino()
  // se envian al front con un mensaje
  console.log('vecino fue actualizado' + vecino)
  res.json(vecino)
});

// monto toal de vecinos 
app.get('/vecinos/resumen/:mes', (req, res) =>{
  // genera un pedido de la url del mes
  const mes = req.params.mes
  let totalRecaudado = 0
  vecinos.forEach(vecino =>{
    // cerificamos con cada vuelta que vecinos tenga datos y lo iguala a la variable
    if(vecino.meses && vecino.meses[mes]){
      totalRecaudado += vecino.meses[mes].monto
    }
  })
  res.json({
    mes:mes,
    total: totalRecaudado
  })
})
// logica par archivos json-dirname carpeta raiz-path.join une rutas
const rutaVecino  = path.join(__dirname, 'data' , 'vecinos.json')
const rutaGasto = path.join (__dirname, 'data', 'gastos.json')

const leerVecino = () =>{
  // validacion de seguridad por si falla algo impredecible
  try{
    // verificacion de archivo
    if(fs.existsSync(rutaVecino)){
      // lectura del archivo
      const data = fs.readFileSync(rutaVecino, 'utf-8')
      // se pasa de json a obj
      return JSON.parse(data);
    }
    // si no existe se devuelve un arreglo vacio
    return []
  } catch (error){
    console.log('error al leer vecinos:', error)
    return []
  }
}
const guardarVecino = ()=>{
  // Esta funcion guarda al vecino en el servidor
  try{
    // guarda los datos en json con un formato legible 
    const data = JSON.stringify(vecinos,null,2)
    //escribe el archivo 
    fs.writeFileSync(rutaVecino, data, 'utf-8')
    console.log('vecino guardado en data base')
  }catch(error){
    console.error('error al guardar vecino en servidor:', error)
  }
}
// logica de gastos
// creo de nuevo el objeto que tenia en main pero dentro del server
app.post('/gastos/' , (req, res) => {
  // validaciones de seguridad
  if(!req.body.descripcion || !req.body.descripcion,trim()){
    return res.status(400).json({
      error: "la descripcion es obligatoria"
    })
  }
  if(!req.body.monto || !req.body.monto,trim()){
    return res.status(400).json({
      error: "el monto es obligatorio"
    })
  }
  const gasto = {
    id: Date.now(),
    descripcion: req.body.descripcion,
    mes: req.body.mes,
    monto: req.body.monto
  }
  gastos.push(gasto)

  guardarGasto()

  res.json(gasto);
})
app.get('/gastos/:mes', (req, res) =>{
  // genera un pedido de la url del mes
  const mes = req.params.mes
  console.log('GET/gastos/mes: - mes solicitado:' , mes)
  const gastosMes = gastos.filter(gasto=>gasto.mes===mes)
  res.json(gastosMes)
})
//monto total de gastos
app.get('/gastos/resumen/:mes', (req, res) =>{
  // genera un pedido de la url del mes
  const mes = req.params.mes
  let totalRecaudado = 0
  gastos.forEach(gasto =>{
    // cerificamos con cada vuelta que vecinos tenga datos y lo iguala a la variable
    if(gasto.mes == mes){
      totalRecaudado += gasto.monto
    }
  })
  res.json({
    mes:mes,
    total: totalRecaudado
  })
})
const leerGasto = () =>{
  // validacion de seguridad por si falla algo impredecible
  try{
    // verificacion de archivo
    if(fs.existsSync(rutaGasto)){
      // lectura del archivo
      const data = fs.readFileSync(rutaGasto, 'utf-8')
      // se pasa de json a obj
      return JSON.parse(data);
    }
    // si no existe se devuelve un arreglo vacio
    return []
  } catch (error){
    console.log('error al leer gasto:', error)
    return []
  }
}
const guardarGasto = () =>{
  // guardamos el gasto en el server 
  try{
    // paso los datos a JSON
    const data = JSON.stringify(gastos,null,2)
    fs.writeFileSync(rutaGasto,data,("utf-8"))
    console.log('gasto guardado en data base')
  }catch(error){
    console.error('error al guardar gasto en servidor:', error)
  }
}
let gastos = leerGasto()
let vecinos = leerVecino()
console.log(`servido iniciado con ${vecinos.length} vecinos en memoria`)
// se inicia el servidor escuchando el puerto
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
