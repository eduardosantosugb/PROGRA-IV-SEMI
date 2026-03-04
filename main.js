const db = new Dexie("db_usss011024");
db.version(1).stores({
    autores: '++idAutor, codigo, nombre, pais, telefono',
    libros: '++idLibro, idAutor, isbn, titulo, editorial, edicion'
});


const autores = {
    data() {
        return {
            autor: { idAutor: undefined, codigo: '', nombre: '', pais: '', telefono: '' },
            accion: 'nuevo'
        }
    },
    methods: {
        async guardar() {
            try {
                if (this.accion === 'nuevo') {
                    delete this.autor.idAutor;
                    await db.autores.add({ ...this.autor });
                    alert("Autor guardado.");
                } else {
                    await db.autores.put({ ...this.autor });
                    alert("Autor actualizado.");
                }
                this.nuevo();
            } catch (e) { alert("Error: " + e); }
        },
        nuevo() {
            this.accion = 'nuevo';
            this.autor = { idAutor: undefined, codigo: '', nombre: '', pais: '', telefono: '' };
        },
        modificarAutor(datos) {
            this.accion = 'modificar';
            this.autor = { ...datos };
        }
    },
    template: `
    <div class="row justify-content-center">
        <div class="col-md-8">
            <form @submit.prevent="guardar">
                <div class="card card-custom">
                    <div class="card-header-custom text-center">REGISTRO DE AUTOR</div>
                    <div class="card-body p-4">
                        <div class="row g-3">
                            <div class="col-md-4"><label class="form-label-custom">CÓDIGO:</label>
                                <input required v-model="autor.codigo" type="text" class="form-control"></div>
                            <div class="col-md-8"><label class="form-label-custom">NOMBRE:</label>
                                <input required v-model="autor.nombre" type="text" class="form-control"></div>
                            <div class="col-md-6"><label class="form-label-custom">PAÍS:</label>
                                <input v-model="autor.pais" type="text" class="form-control"></div>
                            <div class="col-md-6"><label class="form-label-custom">TELÉFONO:</label>
                                <input v-model="autor.telefono" type="text" class="form-control"></div>
                        </div>
                    </div>
                    <div class="card-footer text-center bg-white border-0 pb-3">
                        <button type="submit" class="btn btn-primary btn-custom">GUARDAR</button>
                        <button type="button" @click="nuevo" class="btn btn-warning btn-custom">NUEVO</button>
                        <button type="button" @click="$emit('buscar')" class="btn btn-success btn-custom">BUSCAR</button>
                    </div>
                </div>
            </form>
        </div>
    </div>`
};

const busqueda_autores = {
    data() { return { valor: '', autores: [] } },
    methods: {
        async obtenerAutores() {
            this.autores = await db.autores.filter(a => 
                a.nombre.toLowerCase().includes(this.valor.toLowerCase()) || 
                a.codigo.toLowerCase().includes(this.valor.toLowerCase())
            ).toArray();
        },
        async eliminar(id) {
            if(confirm("¿Eliminar?")) { await db.autores.delete(id); this.obtenerAutores(); }
        }
    },
    template: `
    <div class="mt-4 card card-custom">
        <div class="p-3"><input v-model="valor" @keyup="obtenerAutores" placeholder="Filtrar por nombre o código..." class="form-control"></div>
        <table class="table table-custom mb-0">
            <thead><tr><th>CÓDIGO</th><th>NOMBRE</th><th>ACCIONES</th></tr></thead>
            <tbody>
                <tr v-for="a in autores" :key="a.idAutor">
                    <td>{{a.codigo}}</td><td>{{a.nombre}}</td>
                    <td>
                        <button @click="$emit('modificar', a)" class="btn btn-info btn-sm">Editar</button>
                        <button @click="eliminar(a.idAutor)" class="btn btn-danger btn-sm">X</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>`
};


const libros = {
    data() {
        return {
            libro: { idLibro: undefined, idAutor: '', isbn: '', titulo: '', editorial: '', edicion: '' },
            autoresList: [],
            accion: 'nuevo'
        }
    },
    async mounted() { this.actualizarAutores(); },
    methods: {
        async actualizarAutores() { this.autoresList = await db.autores.toArray(); },
        async guardar() {
            if (this.accion === 'nuevo') delete this.libro.idLibro;
            await db.libros.put({ ...this.libro });
            alert("Libro guardado.");
            this.nuevo();
        },
        nuevo() {
            this.accion = 'nuevo';
            this.libro = { idLibro: undefined, idAutor: '', isbn: '', titulo: '', editorial: '', edicion: '' };
        },
        modificarLibro(datos) {
            this.accion = 'modificar';
            this.libro = { ...datos };
        }
    },
    template: `
    <div class="row justify-content-center">
        <div class="col-md-10">
            <form @submit.prevent="guardar">
                <div class="card card-custom">
                    <div class="card-header-custom text-center">REGISTRO DE LIBRO</div>
                    <div class="card-body p-4">
                        <div class="row g-3">
                            <div class="col-md-6"><label class="form-label-custom">AUTOR:</label>
                                <select required v-model="libro.idAutor" class="form-select" @click="actualizarAutores">
                                    <option v-for="a in autoresList" :value="a.idAutor">{{a.nombre}}</option>
                                </select>
                            </div>
                            <div class="col-md-6"><label class="form-label-custom">ISBN:</label>
                                <input required v-model="libro.isbn" class="form-control"></div>
                            <div class="col-md-12"><label class="form-label-custom">TÍTULO:</label>
                                <input required v-model="libro.titulo" class="form-control"></div>
                            <div class="col-md-6"><label class="form-label-custom">EDITORIAL:</label>
                                <input v-model="libro.editorial" class="form-control"></div>
                            <div class="col-md-6"><label class="form-label-custom">EDICIÓN:</label>
                                <input v-model="libro.edicion" class="form-control"></div>
                        </div>
                    </div>
                    <div class="card-footer text-center bg-white border-0 pb-3">
                        <button type="submit" class="btn btn-primary btn-custom">GUARDAR</button>
                        <button type="button" @click="nuevo" class="btn btn-warning btn-custom">NUEVO</button>
                        <button type="button" @click="$emit('buscar')" class="btn btn-success btn-custom">BUSCAR</button>
                    </div>
                </div>
            </form>
        </div>
    </div>`
};

const busqueda_libros = {
    data() { return { valor: '', libros: [] } },
    methods: {
        async obtenerLibros() {
            this.libros = await db.libros.filter(l => 
                l.titulo.toLowerCase().includes(this.valor.toLowerCase()) || 
                l.isbn.toLowerCase().includes(this.valor.toLowerCase())
            ).toArray();
        },
        async eliminar(id) {
            if(confirm("¿Eliminar?")) { await db.libros.delete(id); this.obtenerLibros(); }
        }
    },
    template: `
    <div class="mt-4 card card-custom">
        <div class="p-3"><input v-model="valor" @keyup="obtenerLibros" placeholder="Filtrar por título o ISBN..." class="form-control"></div>
        <table class="table table-custom mb-0">
            <thead><tr><th>TÍTULO</th><th>ISBN</th><th>ACCIONES</th></tr></thead>
            <tbody>
                <tr v-for="l in libros" :key="l.idLibro">
                    <td>{{l.titulo}}</td><td>{{l.isbn}}</td>
                    <td>
                        <button @click="$emit('modificar', l)" class="btn btn-info btn-sm">Editar</button>
                        <button @click="eliminar(l.idLibro)" class="btn btn-danger btn-sm">X</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>`
};


const { createApp } = Vue;
createApp({
    components: { autores, busqueda_autores, libros, busqueda_libros },
    data() {
        return {
            forms: {
                autores: { mostrar: true },
                busqueda_autores: { mostrar: false },
                libros: { mostrar: false },
                busqueda_libros: { mostrar: false }
            }
        }
    },
    methods: {
        abrirVentana(ventana) {
            this.forms.autores.mostrar = (ventana === 'autores');
            this.forms.libros.mostrar = (ventana === 'libros');
            this.forms.busqueda_autores.mostrar = false;
            this.forms.busqueda_libros.mostrar = false;
        },
        abrirBusqueda(nombreBusqueda, metodo) {
            this.forms[nombreBusqueda].mostrar = !this.forms[nombreBusqueda].mostrar;
            if(this.forms[nombreBusqueda].mostrar) {
                this.$refs[nombreBusqueda][metodo]();
            }
        },
        prepararModificar(form, metodo, datos) {
            this.$refs[form][metodo](datos);
            this.forms[`busqueda_${form}`].mostrar = false;
        }
    }
}).mount('#app');