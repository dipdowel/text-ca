let total = 0;
let report = "";
for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
        const size = (localStorage[key].length + key.length) * 2; // UTF-16

        report += `${key}: ${(size / 1024).toFixed(2)} KB\n`;
        total += size;
    }
}
console.log(`${report}${"-".repeat(30)}\nTotal: ${(total / 1024).toFixed(2)} KB`);


/*
selectedTab: 0.03 KB
macrocells_slot_0: 1364.96 KB
macrocells_slot_11: 1039.93 KB
macrocells_slot_3: 1700.79 KB
macrocells_slot_10: 1364.96 KB
macrocells_slot_2: 1705.42 KB
macrocells_slot_1: 1365.66 KB
totalControlEnabled: 0.05 KB
macrocells_history: 12.48 KB
macrocells_slot_4: 1365.80 KB
------------------------------
Total: 9920.08 KB



selectedTab: 0.03 KB
macrocells_slot_0: 91.03 KB
macrocells_slot_5: 96.78 KB
macrocells_slot_3: 569.88 KB
macrocells_slot_2: 748.01 KB
macrocells_slot_1: 768.21 KB
totalControlEnabled: 0.05 KB
macrocells_history: 14.33 KB
------------------------------
Total: 2288.33 KB
 */