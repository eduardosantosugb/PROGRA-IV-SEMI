const busqueda_alumnos = {
    data() {
        return {
            buscar: '',
            alumnos: []
        }
    },
    methods: {
        modificarAlumno(alumno) {
            this.$emit('modificar', alumno);
        },
        async obtenerAlumnos() {
            try {
                if (this.buscar.trim() === "") {
                    this.alumnos = await db.alumnos.toArray();
                } else {
                    let texto = this.buscar.toLowerCase();
                    this.alumnos = await db.alumnos.filter(alumno =>
                        alumno.codigo.toLowerCase().includes(texto) ||
                        alumno.nombre.toLowerCase().includes(texto)
                    ).toArray();
                }
            } catch (error) {
                console.error("Error cargando alumnos: ", error);
            }
        },
        async eliminarAlumno(idAlumno, e) {
            if(e) e.stopPropagation();
            if (confirm("¿Está seguro de eliminar este registro permanentemente?")) {
                await db.alumnos.delete(idAlumno);
                this.obtenerAlumnos();
            }
        }
    },
    mounted() {
        this.obtenerAlumnos();
    },
    template: `
<div class="row mt-3">
<div class="col-12">
<div class="card card-custom">
<div class="card-header-custom d-flex justify-content-between align-items-center">
<span>LISTADO DE ALUMNOS</span>
<div class="input-group" style="max-width: 300px;">
<span class="input-group-text bg-white border-0"><i class="bi bi-search"></i></span>
<input type="search" v-model="buscar" @keyup="obtenerAlumnos" class="form-control border-0 shadow-none" placeholder="Buscar...">
</div>
</div>
<div class="card-body p-0">
<div class="table-responsive">
<table class="table table-hover table-custom mb-0">
<thead>
<tr>
<th>CÓDIGO</th>
<th>NOMBRE</th>
<th>DIRECCIÓN</th>
<th>EMAIL</th>
<th>TELÉFONO</th>
<th class="text-center">ACCIONES</th>
</tr>
</thead>
<tbody>
<tr v-for="alumno in alumnos" :key="alumno.idAlumno" @click="modificarAlumno(alumno)" style="cursor: pointer">
<td class="fw-bold text-primary">{{ alumno.codigo }}</td>
<td>{{ alumno.nombre }}</td>
<td>{{ alumno.direccion }}</td>
<td>{{ alumno.email }}</td>
<td>{{ alumno.telefono }}</td>
<td class="text-center">
<button class="btn btn-outline-warning btn-sm border-0 me-2" @click.stop="modificarAlumno(alumno)">
<i class="bi bi-pencil-square"></i>
</button>
<button class="btn btn-outline-danger btn-sm border-0" @click.stop="eliminarAlumno(alumno.idAlumno, $event)">
<i class="bi bi-trash-fill"></i>
</button>
</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
</div>
</div>
    `
};