/* =====================================================
   FINCALC
   CALCULADORA DE JUROS COMPOSTOS
===================================================== */


/* =====================================================
   ELEMENTOS
===================================================== */

const initialAmount =
    document.getElementById("initialAmount");

const monthlyContribution =
    document.getElementById("monthlyContribution");

const interestRate =
    document.getElementById("interestRate");

const ratePeriod =
    document.getElementById("ratePeriod");

const period =
    document.getElementById("period");

const periodType =
    document.getElementById("periodType");

const calculateButton =
    document.getElementById("calculateButton");

const finalValue =
    document.getElementById("finalValue");

const totalInvested =
    document.getElementById("totalInvested");

const totalInterest =
    document.getElementById("totalInterest");

const summaryInitial =
    document.getElementById("summaryInitial");

const summaryContributions =
    document.getElementById("summaryContributions");

const summaryReturn =
    document.getElementById("summaryReturn");

const summaryPeriod =
    document.getElementById("summaryPeriod");

const projectionTable =
    document.getElementById("projectionTable");

const themeToggle =
    document.getElementById("themeToggle");

const canvas =
    document.getElementById("investmentChart");

const ctx =
    canvas.getContext("2d");


/* =====================================================
   FORMATAÇÃO
===================================================== */

function formatCurrency(value) {

    return Number(value).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}


function formatPercent(value) {

    return Number(value).toLocaleString(
        "pt-BR",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ) + "%";

}


/* =====================================================
   CONVERTER TAXA ANUAL PARA MENSAL
===================================================== */

function annualToMonthly(rate) {

    /*
        Fórmula:

        taxa mensal =
        (1 + taxa anual)^(1/12) - 1
    */

    return Math.pow(
        1 + rate,
        1 / 12
    ) - 1;

}


/* =====================================================
   CALCULAR INVESTIMENTO
===================================================== */

function calculateInvestment() {

    let initial =
        Number(initialAmount.value) || 0;

    let monthly =
        Number(monthlyContribution.value) || 0;

    let rate =
        Number(interestRate.value) || 0;

    let duration =
        Number(period.value) || 0;


    /* ==========================================
       VALIDAÇÕES
    ========================================== */

    if (initial < 0) {

        initial = 0;

        initialAmount.value = 0;

    }


    if (monthly < 0) {

        monthly = 0;

        monthlyContribution.value = 0;

    }


    if (rate < 0) {

        rate = 0;

        interestRate.value = 0;

    }


    if (duration < 1) {

        duration = 1;

        period.value = 1;

    }


    /* ==========================================
       TRANSFORMAR PERÍODO EM MESES
    ========================================== */

    let months;


    if (periodType.value === "years") {

        months =
            Math.round(
                duration * 12
            );

    } else {

        months =
            Math.round(duration);

    }


    /* ==========================================
       TRANSFORMAR TAXA EM MENSAL
    ========================================== */

    let monthlyRate;


    if (ratePeriod.value === "yearly") {

        monthlyRate =
            annualToMonthly(
                rate / 100
            );

    } else {

        monthlyRate =
            rate / 100;

    }


    /* ==========================================
       SIMULAÇÃO
    ========================================== */

    let balance =
        initial;

    let totalContributions =
        0;

    let data = [];


    /*
        Mês 0
    */

    data.push({

        month: 0,

        invested: initial,

        interest: 0,

        balance: initial

    });


    for (
        let month = 1;
        month <= months;
        month++
    ) {

        /*
            Primeiro aplicamos os juros
            sobre o saldo existente.
        */

        const interest =
            balance *
            monthlyRate;


        balance += interest;


        /*
            Depois adicionamos
            o aporte mensal.
        */

        balance += monthly;


        totalContributions +=
            monthly;


        const invested =
            initial +
            totalContributions;


        const accumulatedInterest =
            balance -
            invested;


        data.push({

            month,

            invested,

            interest:
                accumulatedInterest,

            balance

        });

    }


    /* ==========================================
       RESULTADO FINAL
    ========================================== */

    const final =
        balance;

    const investedTotal =
        initial +
        totalContributions;

    const interestTotal =
        final -
        investedTotal;


    let returnPercentage = 0;


    if (investedTotal > 0) {

        returnPercentage =
            (
                interestTotal /
                investedTotal
            ) * 100;

    }


    /* ==========================================
       ATUALIZAR INTERFACE
    ========================================== */

    finalValue.textContent =
        formatCurrency(final);


    totalInvested.textContent =
        formatCurrency(
            investedTotal
        );


    totalInterest.textContent =
        formatCurrency(
            interestTotal
        );


    summaryInitial.textContent =
        formatCurrency(initial);


    summaryContributions.textContent =
        formatCurrency(
            totalContributions
        );


    summaryReturn.textContent =
        formatPercent(
            returnPercentage
        );


    summaryPeriod.textContent =
        months === 1
            ? "1 mês"
            : `${months} meses`;


    /* ==========================================
       TABELA
    ========================================== */

    renderTable(data);


    /* ==========================================
       GRÁFICO
    ========================================== */

    drawChart(data);

}


/* =====================================================
   TABELA
===================================================== */

function renderTable(data) {

    projectionTable.innerHTML = "";


    /*
        Mostra aproximadamente 12 linhas
        para não deixar a tabela gigante.
    */

    const maxRows = 12;

    let rows;


    if (data.length <= maxRows) {

        rows = data;

    } else {

        const step =
            Math.ceil(
                (data.length - 1) /
                (maxRows - 1)
            );


        rows = [];


        for (
            let i = 0;
            i < data.length;
            i += step
        ) {

            rows.push(
                data[i]
            );

        }


        /*
            Garante o último período.
        */

        if (
            rows[
            rows.length - 1
            ] !==
            data[
            data.length - 1
            ]
        ) {

            rows.push(
                data[
                data.length - 1
                ]
            );

        }

    }


    rows.forEach(item => {

        const row =
            document.createElement("tr");


        let periodText;


        if (item.month === 0) {

            periodText =
                "Início";

        } else {

            periodText =
                item.month === 1
                    ? "1 mês"
                    : `${item.month} meses`;

        }


        row.innerHTML = `

            <td>
                ${periodText}
            </td>

            <td>
                ${formatCurrency(
            item.invested
        )}
            </td>

            <td>
                ${formatCurrency(
            item.interest
        )}
            </td>

            <td>
                ${formatCurrency(
            item.balance
        )}
            </td>

        `;


        projectionTable.appendChild(row);

    });

}


/* =====================================================
   CANVAS
===================================================== */

function resizeCanvas() {

    const rect =
        canvas.getBoundingClientRect();


    const dpr =
        window.devicePixelRatio || 1;


    canvas.width =
        rect.width * dpr;


    canvas.height =
        rect.height * dpr;


    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

}


/* =====================================================
   GRÁFICO
===================================================== */

function drawChart(data) {

    if (!data || data.length === 0) {

        return;

    }


    resizeCanvas();


    const width =
        canvas.clientWidth;

    const height =
        canvas.clientHeight;


    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    /* ==========================================
       CORES DINÂMICAS
    ========================================== */

    const isLight =
        document.body.classList.contains(
            "light"
        );


    const gridColor =
        isLight
            ? "rgba(10,30,35,.08)"
            : "rgba(255,255,255,.07)";


    const textColor =
        isLight
            ? "#667c82"
            : "#8fa8ad";


    const investedColor =
        "#38bdf8";


    const totalColor =
        "#39d9a0";


    /* ==========================================
       DIMENSÕES
    ========================================== */

    const padding = {

        top: 25,

        right: 20,

        bottom: 35,

        left: 60

    };


    const chartWidth =
        width -
        padding.left -
        padding.right;


    const chartHeight =
        height -
        padding.top -
        padding.bottom;


    /* ==========================================
       VALORES
    ========================================== */

    const balances =
        data.map(
            item =>
                item.balance
        );


    const invested =
        data.map(
            item =>
                item.invested
        );


    const allValues =
        balances.concat(
            invested
        );


    let minValue =
        Math.min(
            ...allValues
        );


    let maxValue =
        Math.max(
            ...allValues
        );


    /*
        Evita gráfico achatado
        quando os valores são iguais.
    */

    if (
        minValue ===
        maxValue
    ) {

        maxValue += 100;

    }


    const range =
        maxValue -
        minValue;


    /* ==========================================
       GRID
    ========================================== */

    ctx.strokeStyle =
        gridColor;

    ctx.lineWidth = 1;


    const gridLines = 5;


    for (
        let i = 0;
        i <= gridLines;
        i++
    ) {

        const y =
            padding.top +
            (
                chartHeight *
                i /
                gridLines
            );


        ctx.beginPath();

        ctx.moveTo(
            padding.left,
            y
        );

        ctx.lineTo(
            width -
            padding.right,
            y
        );

        ctx.stroke();


        /*
            Valores do eixo Y
        */

        const value =
            maxValue -
            (
                range *
                i /
                gridLines
            );


        ctx.fillStyle =
            textColor;

        ctx.font =
            "10px Arial";

        ctx.textAlign =
            "right";


        ctx.fillText(

            formatCompactCurrency(
                value
            ),

            padding.left - 10,

            y + 3

        );

    }


    /* ==========================================
       FUNÇÃO DE COORDENADA
    ========================================== */

    function getX(index) {

        if (data.length === 1) {

            return padding.left;

        }


        return (
            padding.left +
            (
                index /
                (data.length - 1)
            ) *
            chartWidth
        );

    }


    function getY(value) {

        return (
            padding.top +
            (
                (
                    maxValue -
                    value
                ) /
                range
            ) *
            chartHeight
        );

    }


    /* ==========================================
       ÁREA DO PATRIMÔNIO
    ========================================== */

    const gradient =
        ctx.createLinearGradient(
            0,
            padding.top,
            0,
            height
        );


    gradient.addColorStop(
        0,
        "rgba(57,217,160,.20)"
    );


    gradient.addColorStop(
        1,
        "rgba(57,217,160,0)"
    );


    ctx.beginPath();


    data.forEach(
        (item, index) => {

            const x =
                getX(index);

            const y =
                getY(
                    item.balance
                );


            if (index === 0) {

                ctx.moveTo(
                    x,
                    y
                );

            } else {

                ctx.lineTo(
                    x,
                    y
                );

            }

        }
    );


    ctx.lineTo(
        getX(
            data.length - 1
        ),
        padding.top +
        chartHeight
    );


    ctx.lineTo(
        padding.left,
        padding.top +
        chartHeight
    );


    ctx.closePath();


    ctx.fillStyle =
        gradient;

    ctx.fill();


    /* ==========================================
       LINHA INVESTIDO
    ========================================== */

    drawLine(
        data,
        "invested",
        investedColor,
        1.8
    );


    /* ==========================================
       LINHA PATRIMÔNIO
    ========================================== */

    drawLine(
        data,
        "balance",
        totalColor,
        2.7
    );


    /* ==========================================
       ÚLTIMO PONTO
    ========================================== */

    const last =
        data[
        data.length - 1
        ];


    const lastX =
        getX(
            data.length - 1
        );


    const lastY =
        getY(
            last.balance
        );


    ctx.beginPath();

    ctx.arc(
        lastX,
        lastY,
        4,
        0,
        Math.PI * 2
    );

    ctx.fillStyle =
        totalColor;

    ctx.fill();


    ctx.beginPath();

    ctx.arc(
        lastX,
        lastY,
        9,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle =
        "rgba(57,217,160,.25)";

    ctx.stroke();


    /* ==========================================
       EIXO X
    ========================================== */

    ctx.fillStyle =
        textColor;

    ctx.font =
        "10px Arial";

    ctx.textAlign =
        "center";


    const labelIndexes = [

        0,

        Math.floor(
            (data.length - 1) / 2
        ),

        data.length - 1

    ];


    labelIndexes.forEach(
        index => {

            const x =
                getX(index);


            let label;


            if (
                data[index].month ===
                0
            ) {

                label = "Início";

            } else {

                label =
                    `${data[index].month}m`;

            }


            ctx.fillText(

                label,

                x,

                height - 10

            );

        }
    );


    /* ==========================================
       FUNÇÃO INTERNA PARA LINHAS
    ========================================== */

    function drawLine(
        values,
        property,
        color,
        lineWidth
    ) {

        ctx.beginPath();


        values.forEach(
            (item, index) => {

                const x =
                    getX(index);

                const y =
                    getY(
                        item[property]
                    );


                if (index === 0) {

                    ctx.moveTo(
                        x,
                        y
                    );

                } else {

                    ctx.lineTo(
                        x,
                        y
                    );

                }

            }
        );


        ctx.strokeStyle =
            color;

        ctx.lineWidth =
            lineWidth;

        ctx.lineJoin =
            "round";

        ctx.lineCap =
            "round";

        ctx.stroke();

    }

}


/* =====================================================
   VALORES COMPACTOS
===================================================== */

function formatCompactCurrency(
    value
) {

    if (value >= 1000000) {

        return (
            "R$ " +
            (
                value /
                1000000
            ).toFixed(1) +
            "M"
        );

    }


    if (value >= 1000) {

        return (
            "R$ " +
            (
                value /
                1000
            ).toFixed(1) +
            "K"
        );

    }


    return (
        "R$ " +
        Math.round(value)
    );

}


/* =====================================================
   TEMA
===================================================== */

function loadTheme() {

    const savedTheme =
        localStorage.getItem(
            "fincalc-theme"
        );


    if (
        savedTheme ===
        "light"
    ) {

        document.body.classList.add(
            "light"
        );

        themeToggle.textContent =
            "🌙";

    } else {

        themeToggle.textContent =
            "☀️";

    }

}


themeToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "light"
        );


        const isLight =
            document.body.classList.contains(
                "light"
            );


        if (isLight) {

            localStorage.setItem(
                "fincalc-theme",
                "light"
            );

            themeToggle.textContent =
                "🌙";

        } else {

            localStorage.setItem(
                "fincalc-theme",
                "dark"
            );

            themeToggle.textContent =
                "☀️";

        }


        calculateInvestment();

    }
);


/* =====================================================
   EVENTOS
===================================================== */

calculateButton.addEventListener("click", () => {

    // Evita clicar várias vezes durante a animação
    if (calculateButton.classList.contains("calculating")) {
        return;
    }

    calculateButton.classList.add("calculating");

    calculateButton.disabled = true;

    calculateButton.innerHTML = `
        <span class="loading-content">
            <span class="loading-spinner"></span>
            Calculando...
        </span>
    `;


    // Pequena pausa para dar sensação de cálculo
    setTimeout(() => {

        calculateInvestment();

        calculateButton.classList.remove("calculating");

        calculateButton.disabled = false;

        calculateButton.innerHTML = `
            <span>
                Calcular investimento
            </span>

            <strong>
                →
            </strong>
        `;

    }, 800);

});


/*
    Também calcula automaticamente
    quando o usuário altera os campos.
*/

[
    initialAmount,

    monthlyContribution,

    interestRate,

    ratePeriod,

    period,

    periodType

].forEach(
    element => {

        element.addEventListener(
            "input",
            calculateInvestment
        );


        element.addEventListener(
            "change",
            calculateInvestment
        );

    }
);


/* =====================================================
   REDIMENSIONAR GRÁFICO
===================================================== */

window.addEventListener(
    "resize",
    () => {

        calculateInvestment();

    }
);


/* =====================================================
   INICIALIZAÇÃO
===================================================== */

loadTheme();

calculateInvestment();