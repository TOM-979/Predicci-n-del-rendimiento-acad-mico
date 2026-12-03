import joblib
import pandas as pd
import streamlit as st

st.set_page_config(page_title="Rendimiento académico", page_icon="🎓", layout="wide")
CLASES = ["Bajo", "Medio", "Alto"]
NUMERICAS = ["age", "G1", "G2", "absences", "studytime", "failures"]
CATEGORICAS = ["curso", "schoolsup", "paid", "activities", "higher", "internet"]
ENTRADAS = NUMERICAS + CATEGORICAS


@st.cache_resource
def cargar():
    return joblib.load("modelo/modelo_rendimiento.joblib")


modelo = cargar()
st.title("Predicción del rendimiento académico")
st.caption("Herramienta de apoyo para el docente. No sirve para sancionar ni excluir estudiantes.")
uno, grupo = st.tabs(["Un estudiante", "Reporte de un grupo"])

with uno:
    si_no = {"No": "no", "Sí": "yes"}
    horas = {"Menos de 2 horas": 1, "De 2 a 5 horas": 2, "De 5 a 10 horas": 3, "Más de 10 horas": 4}
    with st.form("datos"):
        a, b, c = st.columns(3)
        curso = a.selectbox("Curso", ["Matemática", "Lengua"])
        edad = a.number_input("Edad", 15, 22, 17)
        g1 = a.number_input("Nota del periodo 1 (0 a 20)", 0, 20, 8)
        g2 = a.number_input("Nota del periodo 2 (0 a 20)", 0, 20, 8)
        faltas = b.number_input("Inasistencias", 0, 93, 6)
        estudio = b.selectbox("Estudio por semana", list(horas), index=1)
        reprobados = b.number_input("Cursos reprobados antes", 0, 3, 1)
        apoyo = b.selectbox("Recibe refuerzo del colegio", list(si_no))
        clases_extra = c.selectbox("Paga clases particulares", list(si_no))
        actividades = c.selectbox("Participa en actividades extracurriculares", list(si_no))
        superior = c.selectbox("Quiere seguir estudios superiores", list(si_no), index=1)
        internet = c.selectbox("Tiene internet en casa", list(si_no), index=1)
        enviar = st.form_submit_button("Predecir rendimiento", type="primary")

    if enviar:
        fila = pd.DataFrame([{
            "age": edad, "G1": g1, "G2": g2, "absences": faltas, "studytime": horas[estudio],
            "failures": reprobados, "curso": curso, "schoolsup": si_no[apoyo], "paid": si_no[clases_extra],
            "activities": si_no[actividades], "higher": si_no[superior], "internet": si_no[internet]}])
        nivel = modelo.predict(fila[ENTRADAS])[0]
        prob = dict(zip(modelo.classes_, modelo.predict_proba(fila[ENTRADAS])[0]))
        izq, der = st.columns(2)
        with izq:
            aviso = {"Bajo": st.error, "Medio": st.warning, "Alto": st.success}[nivel]
            aviso(f"Nivel de rendimiento estimado: {nivel.upper()}")
            st.write({"Bajo": "Sugerencia: conversar con el estudiante y programar refuerzo.",
                      "Medio": "Sugerencia: hacer seguimiento en las próximas evaluaciones.",
                      "Alto": "Sugerencia: mantener el acompañamiento habitual."}[nivel])
        with der:
            st.write("Probabilidad por nivel")
            st.bar_chart(pd.DataFrame({"Probabilidad": [prob[c] for c in CLASES]},
                                      index=pd.CategoricalIndex(CLASES, categories=CLASES, ordered=True)), height=230)

with grupo:
    st.write("Sube un archivo CSV con las mismas columnas del ejemplo (datos/estudiantes_prueba.csv). No incluyas nombres.")
    archivo = st.file_uploader("Archivo CSV", type="csv")
    ejemplo = st.checkbox("Usar los datos de prueba (no se usaron para entrenar)")
    datos = None
    if archivo is not None:
        datos = pd.read_csv(archivo)
    elif ejemplo:
        datos = pd.read_csv("datos/estudiantes_prueba.csv")
    if datos is not None:
        faltan = [c for c in ENTRADAS if c not in datos.columns]
        if faltan or datos.empty:
            st.error("El archivo está vacío o le faltan columnas: " + ", ".join(faltan))
        else:
            r = datos[ENTRADAS].copy()
            r.insert(0, "Registro", range(1, len(r) + 1))
            r["Nivel estimado"] = modelo.predict(datos[ENTRADAS])
            r["Prob. de nivel Bajo"] = modelo.predict_proba(datos[ENTRADAS])[:, list(modelo.classes_).index("Bajo")].round(2)
            conteo = r["Nivel estimado"].value_counts().reindex(CLASES, fill_value=0)
            for col, nombre in zip(st.columns(3), CLASES):
                col.metric(f"Nivel {nombre}", int(conteo[nombre]))
            st.bar_chart(pd.DataFrame({"Estudiantes": conteo.values},
                                      index=pd.CategoricalIndex(CLASES, categories=CLASES, ordered=True)), height=250)
            st.subheader("Estudiantes que requieren seguimiento (nivel Bajo)")
            bajos = r[r["Nivel estimado"] == "Bajo"].sort_values("Prob. de nivel Bajo", ascending=False)
            st.dataframe(bajos[["Registro", "curso", "G1", "G2", "absences", "Prob. de nivel Bajo"]], hide_index=True)
            st.download_button("Descargar reporte completo", r.to_csv(index=False).encode("utf-8-sig"), "reporte.csv", "text/csv")
