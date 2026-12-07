/*console.log("HELLO WORLD ");
var a;
a = 20;
var a = "Rithun";
console.log(a);

let b;//cant reinitialise
b = 19;
b = 24;
console.log(b);

const c = 40;
console.log(c);

var a = 10;
var b = "10";
console.log(a==b);//checks only the value.
console.log(a===b);//checks value and datatypes.

console.log(a!=b);
console.log(a!==b);

//Primitive datatype;
var mark = 10;
var name = 'Rithun';
var present = true;
var bigInt = 123456n;
var sym = Symbol('h1');
var a;
var b = null;
console.log(typeof mark);
console.log(typeof name);
console.log(typeof present);
console.log(typeof bigInt);
console.log(typeof sym);
console.log(typeof a);
console.log(typeof b);

//non - primitive datatype
var arr = [1,2,3,4];
console.log(typeof arr);

var obj = {
    name : "Rithun",
    dept : "EEE"
}
console.log(typeof obj);

//conditional statement;
var flag = true;
const a = 20;
if(flag){
    const a = 10;
    console.log("FLAG IS TRUE");
}
console.log(a);

var num = 10;
if(num%2===0){
    console.log(num +" is a even number.");
}
else{
    console.log(`${num} is a odd number`);//string literals.another way of string declarartion.
}
var mark = 98;
if(mark>=90){
    console.log(`GRADE : A`);
}
else if(mark>=80){
    console.log(`GRADE : B`);
}
else if(mark>=50){
    console.log(`GRADE : C`);
}
else{
    console.log(`GRADE : D`);
}

var mark = 98;
if(mark>=90){
    console.log(`GRADE : A`);
}
else if(mark>=80){
    console.log(`GRADE : B`);
}
else if(mark>=50){
    console.log(`GRADE : C`);
}
else{
    console.log(`GRADE : D`);
}


var mark = 98;
if(mark>=90){
    console.log(`GRADE : A`);
}
else if(mark>=80){
    console.log(`GRADE : B`);
}
else if(mark>=50){
    console.log(`GRADE : C`);
}
else{
    console.log(`GRADE : D`);
}

var add = (a,b) => {
    
    console.log(a+b);
}
add(10,30);

var sub = (a,b) => {
    console.log(a-b);
}
sub(0,0);
sub(40,15);


var arr = [1,2,3,4,5];
var arr2 = arr.map((n)=>n*2);
console.log(arr);
console.log(arr2);

var even = arr.filter((n)=>n%2!=0);
console.log(even);

var sum = arr.reduce((total,n)=>total=total+n);
console.log(sum);
var sum = arr.reduce((total,n)=>total+n,0);
console.log(sum);

var arr = [1,2,3,4,5];
var evensum = arr.filter(n=>n%2==0)
                 .reduce((total,n)=>total+n,0);
console.log(evensum);
var eventotal = arr.map((n)=>n*2)
                   .filter(n=>n%2==0)
                   .reduce((total,n)=>total+n,1);
console.log(eventotal);

//spread operator :
var arr = [1,2,3];
var newarr = [...arr,4,5,6];
console.log(newarr);

var arr = [
           {name :"Rithun",mark:89},
           {name:"hari",mark:90}

];
var newarr = [
    ...arr,{name:"visal",mark:75}

]
console.log(newarr);


var [m1,m2,m3,m4,m5] = [1,2,3,4,5];
console.log(m1);
console.log(m2);
console.log(m3);
console.log(m4);

var {name,email,mobile,present}= {
    name : "Rithun",
    email : "rithun@gmail.com",
    mobile :9944862206,
    present :true
}
console.log(name);
console.log(email);
console.log(mobile);
console.log(present);

var arr = [1,2,3,4,5];
for(let ind in arr){
    console.log(ind);
}
for(let val of arr){
    console.log(val);
}

var obj = {
    name : "Rithun",
    email : "rithun@gmail.com",
    mobile :9998765432,
    present :true
}
for(let key in obj){
    console.log(key+" : "+obj[key]);
}
    
//call back function ;
const result = (message)=>{
    console.log(message);
}
const add = (a,b,result)=>{
    result(a+b);

}
add(10,20,result);

const promise = new Promise((reject,resolve)=>{
    setTimeout(()=>{
    
    var success = true;
    if(success){
        return resolve("API Works");
    }
    else{
        return reject("FETCH Failed");
    }
       
},5000)
});

promise.then((message)=>console.log(message))
       .catch((err)=>console.log(err));
       

//setTimeout(()=>{
 //   console.log("HELOOOO");
//},5000);
*/
const getdata = async (req,res)=>{
    try{
       res = await fetch("https://jsonplaceholder.typicode.com/posts")
       const data = await res.json();
       console.log(data);
    }
    catch(err){
        console.log(err);
    }
}
getdata();