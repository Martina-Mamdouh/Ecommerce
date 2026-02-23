let currentPage = 1;
const perPage = 8;

export const paginate = (list) => {
  const start = (currentPage - 1) * perPage;
  const end = start + perPage;
  return list.slice(start, end);
};

export const renderPagination = (list, applyFilters) => {

  const pages = Math.ceil(list.length / perPage);
  const container = document.getElementById("pagination");

  if(!container) return;

  container.innerHTML = "";

  for(let i = 1; i <= pages; i++){

    const btn = document.createElement("button");
    btn.textContent = i;

    if(i === currentPage){
      btn.classList.add("active");
    }

    btn.onclick = () => {
      currentPage = i;
      applyFilters();
    };

    container.appendChild(btn);
  }
};