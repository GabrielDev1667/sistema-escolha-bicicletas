--
-- PostgreSQL database dump
--

\restrict D2f2GzJoRPe5d1Hby2NvCiWxv1qLkN36o8SiwIqrNmJ8w548mOF14lAd0VC2A1H

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: fn_libera_bicicleta(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_libera_bicicleta() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE bicicletas SET disponivel = TRUE
    WHERE codigo_bicicleta = OLD.codigo_bicicleta;
    RETURN OLD;
END;
$$;


ALTER FUNCTION public.fn_libera_bicicleta() OWNER TO postgres;

--
-- Name: fn_marca_bicicleta_indisponivel(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_marca_bicicleta_indisponivel() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE bicicletas SET disponivel = FALSE
    WHERE codigo_bicicleta = NEW.codigo_bicicleta;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_marca_bicicleta_indisponivel() OWNER TO postgres;

--
-- Name: sp_registrar_escolha(integer, character varying); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.sp_registrar_escolha(p_id_interessado integer, p_codigo_bicicleta character varying) RETURNS text
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_altura DECIMAL(4,2);
    v_quadro_bicicleta VARCHAR(5);
    v_quadro_ideal VARCHAR(5);
    v_disponivel BOOLEAN;
BEGIN
    SELECT altura INTO v_altura
    FROM interessados
    WHERE id_interessado = p_id_interessado;
 
    IF NOT FOUND THEN
        RETURN 'Erro: Interessado não encontrado';
    END IF;
 
    SELECT quadro_bicicleta, disponivel
    INTO v_quadro_bicicleta, v_disponivel
    FROM bicicletas
    WHERE codigo_bicicleta = p_codigo_bicicleta;
 
    IF NOT FOUND THEN
        RETURN 'Erro: Bicicleta não encontrada';
    END IF;
 
    IF v_altura >= 1.50 AND v_altura <= 1.65 THEN
        v_quadro_ideal := '15';
    ELSIF v_altura > 1.65 AND v_altura <= 1.75 THEN
        v_quadro_ideal := '17';
    ELSIF v_altura > 1.75 THEN
        v_quadro_ideal := '18';
    ELSE
        RETURN 'Erro: Altura fora da faixa permitida';
    END IF;
 
    IF v_quadro_bicicleta != v_quadro_ideal THEN
        RETURN 'Erro: Quadro incompatível. Ideal = ' || v_quadro_ideal
               || ''', Bicicleta = ' || v_quadro_bicicleta || '''';
    END IF;
 
    IF v_disponivel = FALSE THEN
        RETURN 'Erro: Bicicleta indisponível';
    END IF;
 
    INSERT INTO escolhas (id_interessado, codigo_bicicleta, data_escolha)
    VALUES (p_id_interessado, p_codigo_bicicleta, NOW());
 
    UPDATE bicicletas
    SET disponivel = FALSE
    WHERE codigo_bicicleta = p_codigo_bicicleta;
 
    RETURN 'Escolha registrada com sucesso!';
END;
$$;


ALTER FUNCTION public.sp_registrar_escolha(p_id_interessado integer, p_codigo_bicicleta character varying) OWNER TO postgres;

--
-- Name: sp_relatorio_escolhas_por_quadro(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.sp_relatorio_escolhas_por_quadro() RETURNS TABLE(quadro_bicicleta character varying, total_escolhas bigint, total_interessados_diferentes bigint)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT
        b.quadro_bicicleta::VARCHAR,
        COUNT(e.id_escolha) AS total_escolhas,
        COUNT(DISTINCT e.id_interessado) AS total_interessados_diferentes
    FROM bicicletas b
    LEFT JOIN escolhas e
        ON b.codigo_bicicleta = e.codigo_bicicleta
    GROUP BY b.quadro_bicicleta
    ORDER BY b.quadro_bicicleta;
END;
$$;


ALTER FUNCTION public.sp_relatorio_escolhas_por_quadro() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Name: bicicletas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bicicletas (
    codigo_bicicleta text NOT NULL,
    quadro_bicicleta text NOT NULL,
    cor_bicicleta text NOT NULL,
    disponivel boolean DEFAULT true NOT NULL,
    criado_em timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.bicicletas OWNER TO postgres;

--
-- Name: escolhas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.escolhas (
    id_escolha integer NOT NULL,
    data_escolha timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_interessado integer NOT NULL,
    codigo_bicicleta text NOT NULL
);


ALTER TABLE public.escolhas OWNER TO postgres;

--
-- Name: escolhas_id_escolha_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.escolhas_id_escolha_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.escolhas_id_escolha_seq OWNER TO postgres;

--
-- Name: escolhas_id_escolha_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.escolhas_id_escolha_seq OWNED BY public.escolhas.id_escolha;


--
-- Name: interessados; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.interessados (
    id_interessado integer NOT NULL,
    nome text NOT NULL,
    fone text NOT NULL,
    email text NOT NULL,
    altura double precision NOT NULL,
    criado_em timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.interessados OWNER TO postgres;

--
-- Name: interessados_id_interessado_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.interessados_id_interessado_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.interessados_id_interessado_seq OWNER TO postgres;

--
-- Name: interessados_id_interessado_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.interessados_id_interessado_seq OWNED BY public.interessados.id_interessado;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    email text NOT NULL,
    senha text NOT NULL,
    nome text NOT NULL,
    criado_em timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_seq OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: vw_bicicletas_mais_escolhidas; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_bicicletas_mais_escolhidas AS
 SELECT b.codigo_bicicleta,
    b.quadro_bicicleta,
    b.cor_bicicleta,
    count(e.id_escolha) AS total_escolhas
   FROM (public.bicicletas b
     LEFT JOIN public.escolhas e ON ((b.codigo_bicicleta = e.codigo_bicicleta)))
  GROUP BY b.codigo_bicicleta, b.quadro_bicicleta, b.cor_bicicleta
  ORDER BY (count(e.id_escolha)) DESC;


ALTER VIEW public.vw_bicicletas_mais_escolhidas OWNER TO postgres;

--
-- Name: vw_resumo_interessado; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.vw_resumo_interessado AS
 SELECT i.id_interessado,
    i.nome,
    i.email,
    i.fone,
    i.altura,
        CASE
            WHEN ((i.altura >= (1.50)::double precision) AND (i.altura <= (1.65)::double precision)) THEN '15'::text
            WHEN ((i.altura > (1.65)::double precision) AND (i.altura <= (1.75)::double precision)) THEN '17'::text
            WHEN (i.altura > (1.75)::double precision) THEN '18'::text
            ELSE 'Fora da faixa'::text
        END AS quadro_ideal,
    count(e.id_escolha) AS quantidade_escolhas
   FROM (public.interessados i
     LEFT JOIN public.escolhas e ON ((i.id_interessado = e.id_interessado)))
  GROUP BY i.id_interessado, i.nome, i.email, i.fone, i.altura;


ALTER VIEW public.vw_resumo_interessado OWNER TO postgres;

--
-- Name: escolhas id_escolha; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escolhas ALTER COLUMN id_escolha SET DEFAULT nextval('public.escolhas_id_escolha_seq'::regclass);


--
-- Name: interessados id_interessado; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interessados ALTER COLUMN id_interessado SET DEFAULT nextval('public.interessados_id_interessado_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
2294e592-90a8-458f-b160-5c656aa858af	10f839028680e79d128e4502d50384b6fe83c9cc0ec8e07b019805a6a630dc4f	2026-11-26 02:03:00.681237-03	20261126050300_init	\N	\N	2026-11-26 02:03:00.638482-03	1
\.


--
-- Data for Name: bicicletas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bicicletas (codigo_bicicleta, quadro_bicicleta, cor_bicicleta, disponivel, criado_em) FROM stdin;
BIKE001	15	Vermelha	t	2026-11-26 05:03:06.809
BIKE002	15	Azul	t	2026-11-26 05:03:06.814
BIKE003	17	Preta	t	2026-11-26 05:03:06.816
BIKE004	17	Verde	t	2026-11-26 05:03:06.818
BIKE006	18	Amarela	t	2026-11-26 05:03:06.823
BIKE007	15	Cinza	t	2026-11-26 05:03:06.825
BIKE008	17	Laranja	t	2026-11-26 05:03:06.828
BIKE005	18	Branca	t	2026-11-26 05:03:06.821
\.


--
-- Data for Name: escolhas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.escolhas (id_escolha, data_escolha, id_interessado, codigo_bicicleta) FROM stdin;
2	2026-11-26 05:03:06.854	2	BIKE003
3	2026-11-26 05:03:06.856	3	BIKE005
4	2026-11-26 05:03:06.858	2	BIKE004
5	2026-11-26 05:15:08.023	1	BIKE002
\.


--
-- Data for Name: interessados; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interessados (id_interessado, nome, fone, email, altura, criado_em) FROM stdin;
2	Bruno Costa	47999990002	bruno@email.com	1.7	2026-11-26 05:03:06.836
3	Carla Mendes	47999990003	carla@email.com	1.82	2026-11-26 05:03:06.838
4	Diego Oliveira	47999990004	diego@email.com	1.63	2026-11-26 05:03:06.84
5	Elena Santos	47999990005	elena@email.com	1.74	2026-11-26 05:03:06.843
6	João Teste	47999998888	joao.teste@email.com	1.72	2026-11-26 05:14:34.986
1	Ana Silva	47988887777	ana@email.com	1.58	2026-11-26 05:03:06.831
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuarios (id, email, senha, nome, criado_em) FROM stdin;
1	admin@sistema.com	$2a$10$oiSgrLnTn9/z.BvALOhapuuxnvWfLiTXIRWUcaMWAtBiitBJr5w6m	Administrador	2026-11-26 05:03:06.798
2	teste@email.com	$2a$10$qsB5wpfM5St9OWk5ej9pn.2zqp4WtxahM6AaW1cpuLRWgak/JBGwe	Usuário Teste	2026-11-26 05:12:46.445
\.


--
-- Name: escolhas_id_escolha_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.escolhas_id_escolha_seq', 6, true);


--
-- Name: interessados_id_interessado_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interessados_id_interessado_seq', 6, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 2, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: bicicletas bicicletas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bicicletas
    ADD CONSTRAINT bicicletas_pkey PRIMARY KEY (codigo_bicicleta);


--
-- Name: escolhas escolhas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escolhas
    ADD CONSTRAINT escolhas_pkey PRIMARY KEY (id_escolha);


--
-- Name: interessados interessados_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interessados
    ADD CONSTRAINT interessados_pkey PRIMARY KEY (id_interessado);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: interessados_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX interessados_email_key ON public.interessados USING btree (email);


--
-- Name: usuarios_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX usuarios_email_key ON public.usuarios USING btree (email);


--
-- Name: escolhas trg_libera_bicicleta; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_libera_bicicleta AFTER DELETE ON public.escolhas FOR EACH ROW EXECUTE FUNCTION public.fn_libera_bicicleta();


--
-- Name: escolhas trg_marca_bicicleta_indisponivel; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_marca_bicicleta_indisponivel AFTER INSERT ON public.escolhas FOR EACH ROW EXECUTE FUNCTION public.fn_marca_bicicleta_indisponivel();


--
-- Name: escolhas escolhas_codigo_bicicleta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escolhas
    ADD CONSTRAINT escolhas_codigo_bicicleta_fkey FOREIGN KEY (codigo_bicicleta) REFERENCES public.bicicletas(codigo_bicicleta) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: escolhas escolhas_id_interessado_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escolhas
    ADD CONSTRAINT escolhas_id_interessado_fkey FOREIGN KEY (id_interessado) REFERENCES public.interessados(id_interessado) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict D2f2GzJoRPe5d1Hby2NvCiWxv1qLkN36o8SiwIqrNmJ8w548mOF14lAd0VC2A1H

