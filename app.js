// ==============================
// 排班工资助手核心程序
// app.js 第1部分
// ==============================


// 默认数据

let shifts = JSON.parse(
    localStorage.getItem("shifts")
) || [];


let hourlyRate = Number(
    localStorage.getItem("hourlyRate")
) || 0;



// 页面加载

window.onload = function(){

    document
    .getElementById("hourlyRate")
    .value = hourlyRate;


    updateAll();

};




// 保存时薪

document
.getElementById("saveRate")
.onclick = function(){

    let rate =
    Number(
        document
        .getElementById("hourlyRate")
        .value
    );


    if(rate<=0){

        alert("请输入正确时薪");

        return;

    }


    hourlyRate = rate;


    localStorage.setItem(
        "hourlyRate",
        hourlyRate
    );


    updateAll();


    alert(
        "时薪保存成功"
    );

};




// 保存排班

document
.getElementById("saveShift")
.onclick=function(){


    let date =
    document
    .getElementById("workDate")
    .value;


    let start =
    document
    .getElementById("startTime")
    .value;


    let end =
    document
    .getElementById("endTime")
    .value;


    let breakTime =
    Number(
        document
        .getElementById("breakTime")
        .value
    );



    if(
        !date ||
        !start ||
        !end
    ){

        alert(
            "请填写完整排班信息"
        );

        return;

    }



    let hours =
    calculateHours(
        start,
        end,
        breakTime
    );



    let money =
    hours *
    hourlyRate;



    let item={

        id:
        Date.now(),


        date:date,


        start:start,


        end:end,


        breakTime:breakTime,


        hours:
        Number(hours.toFixed(2)),


        money:
        Number(money.toFixed(2))


    };



    shifts.push(item);



    saveData();



    clearInput();


    updateAll();


    alert(
        "排班添加成功"
    );


};




// 计算排班小时

function calculateHours(
    start,
    end,
    breakTime
){


    let s =
    start.split(":");


    let e =
    end.split(":");



    let startMinutes =
    Number(s[0])*60+
    Number(s[1]);



    let endMinutes =
    Number(e[0])*60+
    Number(e[1]);



    // 跨夜班

    if(
        endMinutes <
        startMinutes
    ){

        endMinutes += 24*60;

    }



    let total =
    endMinutes -
    startMinutes;



    total -= breakTime;



    if(total<0){

        total=0;

    }



    return total/60;


}
// ==============================
// app.js 第2部分
// 数据保存 + 列表显示
// ==============================



// 保存全部数据

function saveData(){

    localStorage.setItem(
        "shifts",
        JSON.stringify(shifts)
    );

}



// 清空输入框

function clearInput(){


    document
    .getElementById("workDate")
    .value="";


    document
    .getElementById("startTime")
    .value="";


    document
    .getElementById("endTime")
    .value="";


    document
    .getElementById("breakTime")
    .value="60";


}



// 更新所有显示

function updateAll(){

    showShiftList();

    updateSummary();

    showTodayShift();

}




// 显示排班列表

function showShiftList(){


    let box =
    document
    .getElementById("shiftTable");



    box.innerHTML="";



    if(shifts.length===0){


        box.innerHTML=
        `
        <tr>
        <td colspan="5">
        暂无排班
        </td>
        </tr>
        `;


        return;

    }




    // 日期排序

    shifts.sort(
        function(a,b){

            return new Date(a.date)
            -
            new Date(b.date);

        }
    );





    shifts.forEach(
        function(item){



        let tr =
        document.createElement("tr");



        tr.innerHTML=

        `

        <td>

        ${item.date}

        </td>


        <td>

        ${item.start}

        -

        ${item.end}

        </td>


        <td>

        ${item.hours}

        h

        </td>



        <td>

        ￥${item.money}

        </td>



        <td>


        <button
        class="deleteBtn"
        onclick="deleteShift(${item.id})">

        删除

        </button>


        </td>


        `;



        box.appendChild(tr);



        }

    );



}




// 删除排班

function deleteShift(id){



    let ok =
    confirm(
        "确定删除这个排班吗？"
    );



    if(!ok){

        return;

    }



    shifts =
    shifts.filter(
        function(item){

            return item.id!==id;

        }
    );



    saveData();


    updateAll();



}






// 显示今天排班

function showTodayShift(){


    let today =
    new Date();


    let y =
    today.getFullYear();



    let m =
    String(
        today.getMonth()+1
    )
    .padStart(2,"0");



    let d =
    String(
        today.getDate()
    )
    .padStart(2,"0");



    let todayStr =
    `${y}-${m}-${d}`;




    let todayData =
    shifts.find(
        function(item){

            return item.date===todayStr;

        }
    );




    let box =
    document
    .getElementById(
        "todayShift"
    );




    if(todayData){


        box.innerHTML=

        `
        ${todayData.start}
        -
        ${todayData.end}

        <br>

        工时：
        ${todayData.hours}小时

        <br>

        工资：
        ￥${todayData.money}

        `;


    }
    else{


        box.innerHTML=
        "今天没有排班";


    }



}
// ==============================
// app.js 第3部分
// 月统计功能
// ==============================



// 更新月统计

function updateSummary(){



    let now =
    new Date();



    let year =
    now.getFullYear();



    let month =
    now.getMonth()+1;



    let monthData =
    shifts.filter(
        function(item){


            let d =
            new Date(item.date);



            return (

                d.getFullYear()
                ===
                year

                &&

                d.getMonth()+1
                ===
                month

            );


        }
    );




    let totalHours = 0;


    let totalMoney = 0;




    monthData.forEach(
        function(item){


            totalHours +=
            Number(item.hours);


            totalMoney +=
            Number(item.money);



        }
    );




    document
    .getElementById(
        "monthHours"
    )
    .innerText =
    totalHours.toFixed(2);




    document
    .getElementById(
        "monthSalary"
    )
    .innerText =
    "￥"+
    totalMoney.toFixed(2);




    document
    .getElementById(
        "monthDays"
    )
    .innerText =
    monthData.length;



}





// 获取指定月份统计

function getMonthStatistics(
    year,
    month
){


    let data =
    shifts.filter(
        function(item){


            let date =
            new Date(item.date);



            return (

                date.getFullYear()
                ===
                year

                &&

                date.getMonth()+1
                ===
                month

            );


        }
    );



    let result={


        days:
        data.length,


        hours:0,


        money:0


    };




    data.forEach(
        function(item){


            result.hours +=
            Number(item.hours);


            result.money +=
            Number(item.money);


        }
    );



    result.hours =
    Number(
        result.hours.toFixed(2)
    );



    result.money =
    Number(
        result.money.toFixed(2)
    );



    return result;


}





// 修改排班

function editShift(id){



    let item =
    shifts.find(
        function(x){

            return x.id===id;

        }
    );



    if(!item){

        return;

    }



    document
    .getElementById(
        "workDate"
    )
    .value =
    item.date;



    document
    .getElementById(
        "startTime"
    )
    .value =
    item.start;



    document
    .getElementById(
        "endTime"
    )
    .value =
    item.end;



    document
    .getElementById(
        "breakTime"
    )
    .value =
    item.breakTime;




    deleteShift(id);



}



// 获取全部工资

function getTotalSalary(){



    let total=0;



    shifts.forEach(
        function(item){


            total +=
            Number(item.money);



        }
    );



    return Number(
        total.toFixed(2)
    );



}





// 获取全部工时

function getTotalHours(){



    let total=0;



    shifts.forEach(
        function(item){


            total +=
            Number(item.hours);


        }
    );



    return Number(
        total.toFixed(2)
    );



}


// ==============================
// app.js 第4部分
// 工具功能 + 初始化
// ==============================



// 导出工资数据

function exportSalary(){


    let data = {

        time:
        new Date()
        .toLocaleString(),


        rate:
        hourlyRate,


        days:
        shifts.length,


        hours:
        getTotalHours(),


        money:
        getTotalSalary(),


        shifts:
        shifts

    };



    let text =
    JSON.stringify(
        data,
        null,
        2
    );



    let blob =
    new Blob(
        [
            text
        ],
        {
            type:
            "application/json"
        }
    );



    let url =
    URL
    .createObjectURL(
        blob
    );



    let a =
    document
    .createElement(
        "a"
    );



    a.href=url;


    a.download=
    "排班工资记录.json";



    a.click();



    URL
    .revokeObjectURL(
        url
    );


}





// 清除全部数据

function clearAllData(){



    let ok =
    confirm(
        "确定删除全部排班数据？"
    );



    if(!ok){

        return;

    }



    shifts=[];



    localStorage.removeItem(
        "shifts"
    );



    updateAll();


}





// 获取今天日期

function getToday(){


    let d =
    new Date();



    let y =
    d.getFullYear();



    let m =
    String(
        d.getMonth()+1
    )
    .padStart(2,"0");



    let day =
    String(
        d.getDate()
    )
    .padStart(2,"0");



    return `${y}-${m}-${day}`;

}




// 页面启动检测

function init(){


    console.log(
        "排班工资助手启动成功"
    );



    console.log(
        "当前时薪:",
        hourlyRate
    );



    console.log(
        "当前排班:",
        shifts.length
    );



    updateAll();


}




// 页面完全加载后运行

window.addEventListener(
    "load",
    function(){


        init();


    }
);